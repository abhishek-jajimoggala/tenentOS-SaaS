
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");

// =====================================
// ADMIN ASSIGNS TASK
// =====================================

const assignTask = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;
        const Employee = req.tenantModels.Employee;

        const { title, description, employeeId, deadline } = req.body || {};

        if (
            !title?.trim() ||
            !description?.trim() ||
            !employeeId ||
            !deadline
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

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

        const employee = await Employee.findOne({
            employeeId: employeeId.trim(),
            tenantId: req.tenantId,
            status: "active"
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Active employee not found in this company"
            });
        }

        const adminId = req.admin.adminId || req.admin.id;

        const task = await Task.create({
            title: title.trim(),
            description: description.trim(),
            assignedTo: employee._id,
            employeeId: employee.employeeId,
            tenantId: req.tenantId,
            assignedBy: adminId,
            deadline: taskDeadline,
            status: "Assigned"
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
            message: error.message
        });
    }
};


// =====================================
// EMPLOYEE SUBMITS TASK
// =====================================

const submitTask = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;

        console.log("SUBMIT TASK BODY:", req.body);
        console.log("UPLOADED FILE:", req.file);
        console.log("EMPLOYEE ID:", req.employee?._id);
        console.log("EMPLOYEE EMPLOYEEID:", req.employee?.employeeId);
        console.log("TENANT ID:", req.tenantId);

        const { taskId, submissionText } = req.body || {};

        // Task ID is compulsory.
        // Submission text OR uploaded file must be provided.

        const text = typeof submissionText === "string"
            ? submissionText.trim()
            : "";

        if (!taskId || (!text && !req.file)) {
            return res.status(400).json({
                success: false,
                message: "Please enter submission details or upload a document"
            });
        }

        // Validate task ID
        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        // Verify employee identity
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

        // Check deadline
        if (new Date() > task.deadline) {
            task.status = "Expired";
            await task.save();

            return res.status(400).json({
                success: false,
                message: "Task deadline has expired. Submission is not allowed"
            });
        }

        // Only Assigned or In Progress tasks can be submitted
        if (
            task.status !== "Assigned" &&
            task.status !== "In Progress"
        ) {
            return res.status(400).json({
                success: false,
                message: "Task cannot be submitted in its current status"
            });
        }

        // Save submission text if provided
        task.submissionText = text;

        // Save uploaded file details if provided
        if (req.file) {
            const uploadFolder = path.resolve(__dirname, "../uploads");

            task.submissionFile = path
                .relative(uploadFolder, req.file.path)
                .split(path.sep)
                .join("/");

            task.submissionFileName = req.file.originalname;
        }

        task.submittedAt = new Date();
        task.status = "Submitted";

        await task.save();

        const taskData = task.toObject();

        // Do not expose server file path
    taskData.hasSubmissionFile = !!taskData.submissionFile;

        return res.status(200).json({
            success: true,
            message: "Task submitted successfully",
            task: taskData
        });

    } catch (error) {
        console.error("Submit Task Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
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
                status: {
                    $in: ["Assigned", "In Progress"]
                },
                deadline: {
                    $lt: new Date()
                }
            },
            {
                $set: {
                    status: "Expired"
                }
            }
        );

        // Fetch logged-in employee tasks
        const tasks = await Task.find({
            employeeId: req.employee.employeeId,
            tenantId: req.tenantId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalTasks: tasks.length,
            tasks
        });

    } catch (error) {
        console.error("Get My Tasks Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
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
        }).sort({ submittedAt: -1 });

        const taskList = tasks.map(task => {
            const taskData = task.toObject();

            // Do not expose server file path
            delete taskData.submissionFile;

            return taskData;
        });

        return res.status(200).json({
            success: true,
            totalTasks: taskList.length,
            tasks: taskList
        });

    } catch (error) {
        console.error("Get Submitted Tasks Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================
// ADMIN REVIEWS TASK
// =====================================

const reviewTask = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;

        const { decision, reviewComment } = req.body || {};
        const { taskId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        if (!["Approved", "Rejected"].includes(decision)) {
            return res.status(400).json({
                success: false,
                message: "Decision must be Approved or Rejected"
            });
        }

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

        task.status = decision;
        task.reviewComment = reviewComment || "";
        task.reviewedBy = req.admin.adminId || req.admin.id;
        task.reviewedAt = new Date();

        await task.save();

        const taskData = task.toObject();

        // Do not expose server file path
        delete taskData.submissionFile;

        return res.status(200).json({
            success: true,
            message: `Task ${decision} successfully`,
            task: taskData
        });

    } catch (error) {
        console.error("Review Task Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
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
        const relativePath = path.relative(uploadFolder, filePath);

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
            message: error.message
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
    reviewTask,
    downloadTaskFile
};
