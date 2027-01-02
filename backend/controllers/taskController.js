
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");

const {
    createNotification
} = require("./notificationController");

// =====================================
// SAFE NOTIFICATION HELPER
// Notification failure should not fail task operation
// =====================================

const sendTaskNotification = async (notificationData) => {
    try {
        await createNotification(notificationData);
    } catch (error) {
        console.error(
            "Task Notification Error:",
            error.message
        );
    }
};

// =====================================
// HIDE SERVER FILE PATHS
// =====================================

const hideSubmissionPaths = (task) => {
    const taskData = task.toObject();

    taskData.hasSubmissionFile = !!taskData.submissionFile;
    delete taskData.submissionFile;

    taskData.submissionHistory = (
        taskData.submissionHistory || []
    ).map(item => {
        const historyItem = { ...item };

        historyItem.hasSubmissionFile =
            !!historyItem.submissionFile;

        delete historyItem.submissionFile;

        return historyItem;
    });

    return taskData;
};


// =====================================
// ADMIN / MANAGER ASSIGNS TASK
// =====================================

const assignTask = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;
        const Employee = req.tenantModels.Employee;

        const isManager = !!req.employeeRecord;
        const isAdmin = !!req.admin;

        // Authentication check
        if (!isAdmin && !isManager) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        // Manager permission check
        if (
            isManager &&
            !req.employeePermissions?.includes("manage_tasks")
        ) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to assign tasks"
            });
        }

        const {
            title,
            description,
            employeeId,
            deadline
        } = req.body || {};

        // Required fields validation
        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof description !== "string" ||
            !description.trim() ||
            typeof employeeId !== "string" ||
            !employeeId.trim() ||
            !deadline
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        // Deadline validation
        const taskDeadline = new Date(deadline);

        if (
            isNaN(taskDeadline.getTime()) ||
            taskDeadline <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid future deadline"
            });
        }

        // Find active Worker in the same tenant
        const employee = await Employee.findOne({
            employeeId: employeeId.trim(),
            tenantId: req.tenantId,
            status: "active",
            role: /^worker$/i
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Active Worker not found in this company"
            });
        }

        // Prepare task data
        const taskData = {
            title: title.trim(),
            description: description.trim(),
            assignedTo: employee._id,
            employeeId: employee.employeeId,
            tenantId: req.tenantId,
            deadline: taskDeadline,
            status: "Assigned"
        };

        // Admin or Manager assigner
        if (isAdmin) {
            taskData.assignedBy =
                req.admin.adminId || req.admin.id;
            taskData.assignedByEmployee = null;
        } else {
            taskData.assignedBy = null;
            taskData.assignedByEmployee =
                req.employeeRecord._id;
        }

        const task = await Task.create(taskData);

        // Notify assigned Worker
        await sendTaskNotification({
            tenantModels: req.tenantModels,
            tenantId: req.tenantId,
            recipientId: employee._id,
            recipientRole: "Employee",
            title: "New Task Assigned",
            message: `A new task "${task.title}" has been assigned to you.`,
            type: "TASK_ASSIGNED",
            relatedId: task._id,
            relatedModel: "Task"
        });

        return res.status(201).json({
            success: true,
            message: "Task assigned successfully",
            task
        });

    } catch (error) {
        console.error("Assign Task Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to assign task"
        });
    }
};

// =====================================
// EMPLOYEE SUBMITS / RESUBMITS TASK
// =====================================

const submitTask = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;
        const Admin = req.tenantModels.Admin;

        const {
            taskId,
            submissionText
        } = req.body || {};

        const text =
            typeof submissionText === "string"
                ? submissionText.trim()
                : "";

        // Text and document are compulsory
        if (!taskId || !text || !req.file) {
            return res.status(400).json({
                success: false,
                message: "Task ID, submission text and document are required"
            });
        }

        // Validate task ID
        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        // Verify employee authentication
        if (!req.employee || !req.employee.employeeId) {
            return res.status(401).json({
                success: false,
                message: "Employee authentication information missing"
            });
        }

        // Find task assigned to logged-in employee
        const task = await Task.findOne({
            _id: taskId,
            employeeId: req.employee.employeeId,
            tenantId: req.tenantId
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found for this employee"
            });
        }

        const isResubmission =
            task.status === "Rejected" &&
            task.resubmissionAllowed === true;

        // Check deadline
        if (new Date() >= new Date(task.deadline)) {
            if (
                task.status === "Assigned" ||
                task.status === "In Progress" ||
                isResubmission
            ) {
                task.status = "Expired";
                task.resubmissionAllowed = false;
                await task.save();
            }

            return res.status(400).json({
                success: false,
                message: "Task deadline has expired. Submission is not allowed."
            });
        }

        // Only Assigned, In Progress or Admin-authorized resubmission
        if (
            task.status !== "Assigned" &&
            task.status !== "In Progress" &&
            !isResubmission
        ) {
            return res.status(400).json({
                success: false,
                message: "Task cannot be submitted in its current status"
            });
        }

        // Prepare uploaded file path
        const uploadFolder = path.resolve(__dirname, "../uploads");

        const storedFilePath = path
            .relative(uploadFolder, req.file.path)
            .split(path.sep)
            .join("/");

        const submittedAt = new Date();

        // Save every attempt in submission history
        if (!Array.isArray(task.submissionHistory)) {
            task.submissionHistory = [];
        }

        const attemptNumber =
            task.submissionHistory.length + 1;

        task.submissionHistory.push({
            submissionText: text,
            submissionFile: storedFilePath,
            submissionFileName: req.file.originalname,
            submissionFileType: req.file.mimetype,
            submissionFileSize: req.file.size,
            submittedAt,
            attemptNumber
        });

        // Update latest submission
        task.submissionText = text;
        task.submissionFile = storedFilePath;
        task.submissionFileName = req.file.originalname;
        task.submissionFileType = req.file.mimetype;
        task.submissionFileSize = req.file.size;
        task.submittedAt = submittedAt;
        task.status = "Submitted";

        // Increment only when employee resubmits
        if (isResubmission) {
            task.resubmissionCount =
                (task.resubmissionCount || 0) + 1;
        }

        // Consume Admin permission after resubmission
        task.resubmissionAllowed = false;

        await task.save();

        // Notify company Admin
        try {
            const admin = await Admin.findOne({});

            if (admin) {
                await sendTaskNotification({
                    tenantModels: req.tenantModels,
                    tenantId: req.tenantId,
                    recipientId: admin._id,
                    recipientRole: "Admin",
                    title: isResubmission
                        ? "Task Resubmitted"
                        : "Task Submitted",
                    message: `Employee ${req.employee.employeeId} ${isResubmission ? "resubmitted" : "submitted"} task "${task.title}".`,
                    type: "TASK_SUBMITTED",
                    relatedId: task._id,
                    relatedModel: "Task"
                });
            }
        } catch (notificationError) {
            console.error(
                "Admin Notification Error:",
                notificationError.message
            );
        }

        return res.status(200).json({
            success: true,
            message: isResubmission
                ? "Task resubmitted successfully"
                : "Task submitted successfully",
            task: hideSubmissionPaths(task)
        });

    } catch (error) {
        console.error("Submit Task Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to submit task"
        });
    }
};

// =====================================
// EMPLOYEE VIEWS ASSIGNED TASKS
// =====================================

const getMyTasks = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;

        if (!req.employee || !req.employee.employeeId) {
            return res.status(401).json({
                success: false,
                message: "Employee authentication information missing"
            });
        }

        // Automatically expire overdue unfinished tasks
        await Task.updateMany(
            {
                employeeId: req.employee.employeeId,
                tenantId: req.tenantId,
                deadline: {
                    $lte: new Date()
                },
                $or: [
                    {
                        status: {
                            $in: ["Assigned", "In Progress"]
                        }
                    },
                    {
                        status: "Rejected",
                        resubmissionAllowed: true
                    }
                ]
            },
            {
                $set: {
                    status: "Expired",
                    resubmissionAllowed: false
                }
            }
        );

        // Fetch employee tasks
        const tasks = await Task.find({
            employeeId: req.employee.employeeId,
            tenantId: req.tenantId
        }).sort({
            createdAt: -1
        });

        return res.status(200).json({
            success: true,
            totalTasks: tasks.length,
            tasks: tasks.map(hideSubmissionPaths)
        });

    } catch (error) {
        console.error("Get My Tasks Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch employee tasks"
        });
    }
};

// =====================================
// ADMIN VIEWS SUBMITTED TASKS
// =====================================

const getSubmittedTasks = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;

        const tasks = await Task.find({
            tenantId: req.tenantId,
            status: "Submitted"
        }).sort({
            submittedAt: -1
        });

        const taskList = tasks.map(hideSubmissionPaths);

        return res.status(200).json({
            success: true,
            totalTasks: taskList.length,
            tasks: taskList
        });

    } catch (error) {
        console.error("Get Submitted Tasks Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch submitted tasks"
        });
    }
};

// =====================================
// ADMIN REVIEWS TASK
// APPROVED / REJECTED / RESUBMIT
// =====================================

const reviewTask = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;

        const {
            decision,
            reviewComment,
            newDeadline
        } = req.body || {};

        const { taskId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        if (
            !["Approved", "Rejected", "Resubmit"].includes(decision)
        ) {
            return res.status(400).json({
                success: false,
                message: "Decision must be Approved, Rejected or Resubmit"
            });
        }

        let updatedDeadline = null;

        // Resubmission requires a new future deadline
        if (decision === "Resubmit") {
            if (!newDeadline) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a new deadline for resubmission"
                });
            }

            updatedDeadline = new Date(newDeadline);

            if (
                isNaN(updatedDeadline.getTime()) ||
                updatedDeadline <= new Date()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid future deadline"
                });
            }
        }

        // Only Submitted tasks can be reviewed
        const task = await Task.findOne({
            _id: taskId,
            tenantId: req.tenantId,
            status: "Submitted"
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Submitted task not found"
            });
        }

        task.reviewComment =
            typeof reviewComment === "string"
                ? reviewComment.trim()
                : "";

        task.reviewedBy =
            req.admin.adminId || req.admin.id;

        task.reviewedAt = new Date();

        if (decision === "Approved") {
            task.status = "Approved";
            task.resubmissionAllowed = false;
        }

        if (decision === "Rejected") {
            task.status = "Rejected";
            task.resubmissionAllowed = false;
        }

        if (decision === "Resubmit") {
            task.status = "Rejected";
            task.resubmissionAllowed = true;
            task.deadline = updatedDeadline;
        }

        await task.save();

        // Notify employee about review result
        const notificationMessage =
            decision === "Approved"
                ? `Your task "${task.title}" has been approved.`
                : decision === "Rejected"
                    ? `Your task "${task.title}" has been rejected.`
                    : `Your task "${task.title}" needs changes. Admin has allowed resubmission until ${updatedDeadline.toLocaleString()}.`;

        await sendTaskNotification({
            tenantModels: req.tenantModels,
            tenantId: req.tenantId,
            recipientId: task.assignedTo,
            recipientRole: "Employee",
            title: decision === "Approved"
                ? "Task Approved"
                : decision === "Rejected"
                    ? "Task Rejected"
                    : "Resubmission Allowed",
            message: notificationMessage,
            type: decision === "Approved"
                ? "TASK_APPROVED"
                : "TASK_REJECTED",
            relatedId: task._id,
            relatedModel: "Task"
        });

        return res.status(200).json({
            success: true,
            message: decision === "Resubmit"
                ? "Resubmission allowed and new deadline updated"
                : `Task ${decision} successfully`,
            task: hideSubmissionPaths(task)
        });

    } catch (error) {
        console.error("Review Task Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to review task"
        });
    }
};

// =====================================
// ADMIN DOWNLOADS TASK FILE
// =====================================

const downloadTaskFile = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;
        const { taskId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOne({
            _id: taskId,
            tenantId: req.tenantId
        });

        if (!task || !task.submissionFile) {
            return res.status(404).json({
                success: false,
                message: "Task file not found"
            });
        }

        const uploadFolder = path.resolve(__dirname, "../uploads");

        const storedPath = task.submissionFile;

        const filePath = path.isAbsolute(storedPath)
            ? path.resolve(storedPath)
            : path.resolve(uploadFolder, storedPath);

        // Prevent access outside uploads folder
        const relativePath = path.relative(
            uploadFolder,
            filePath
        );

        if (
            relativePath.startsWith("..") ||
            path.isAbsolute(relativePath)
        ) {
            return res.status(403).json({
                success: false,
                message: "Invalid file location"
            });
        }

        if (
            !fs.existsSync(filePath) ||
            !fs.statSync(filePath).isFile()
        ) {
            return res.status(404).json({
                success: false,
                message: "File does not exist"
            });
        }

        const downloadName = path.basename(
            task.submissionFileName || "submission"
        );

        return res.download(filePath, downloadName);

    } catch (error) {
        console.error("Download Task File Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to download task file"
        });
    }
};

// =====================================
// ADMIN VIEWS ALL TASKS FOR REPORTS
// =====================================

const getAllTasks = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;

        // Automatically expire overdue unfinished tasks
        await Task.updateMany(
            {
                tenantId: req.tenantId,
                deadline: {
                    $lte: new Date()
                },
                $or: [
                    {
                        status: {
                            $in: ["Assigned", "In Progress"]
                        }
                    },
                    {
                        status: "Rejected",
                        resubmissionAllowed: true
                    }
                ]
            },
            {
                $set: {
                    status: "Expired",
                    resubmissionAllowed: false
                }
            }
        );

        // Fetch all tenant tasks
        const tasks = await Task.find({
            tenantId: req.tenantId
        })
            .populate(
                "assignedTo",
                "fullName employeeId email"
            )
            .sort({
                createdAt: -1
            });

        const taskList = tasks.map(hideSubmissionPaths);

        return res.status(200).json({
            success: true,
            totalTasks: taskList.length,
            tasks: taskList
        });

    } catch (error) {
        console.error("Get All Tasks Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch company task reports"
        });
    }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
    assignTask,
    submitTask,
    getMyTasks,
    getSubmittedTasks,
    getAllTasks,
    reviewTask,
    downloadTaskFile
};
