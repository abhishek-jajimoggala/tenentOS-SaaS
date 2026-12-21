
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");

// Admin assigns a task to an employee
const assignTask = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;
        const Employee = req.tenantModels.Employee;

        const { title, description, employeeId, deadline } = req.body;

        if (!title || !description || !employeeId || !deadline) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        const taskDeadline = new Date(deadline);

        if (isNaN(taskDeadline.getTime()) || taskDeadline <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid future deadline"
            });
        }

        const employee = await Employee.findOne({
            employeeId,
            tenantId: req.tenantId,
            status: "active"
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Active employee not found in this company"
            });
        }

        const task = await Task.create({
            title,
            description,
            assignedTo: employee._id,
            employeeId: employee.employeeId,
            tenantId: req.tenantId,
            assignedBy: req.admin.adminId || req.admin.id,
            deadline: taskDeadline
        });

        return res.status(201).json({
            success: true,
            message: "Task assigned successfully",
            task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Employee submits completed task with file
const submitTask = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;

        const { taskId, submissionText } = req.body;

        if (!taskId || !submissionText) {
            return res.status(400).json({
                success: false,
                message: "Task ID and submission text are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOne({
            _id: taskId,
            employeeId: req.employee.employeeId,
            tenantId: req.tenantId
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        if (new Date() > task.deadline) {
            task.status = "Expired";
            await task.save();

            return res.status(400).json({
                success: false,
                message: "Task deadline has expired. Submission is not allowed"
            });
        }

        if (
            task.status !== "Assigned" &&
            task.status !== "In Progress"
        ) {
            return res.status(400).json({
                success: false,
                message: "Task cannot be submitted in its current status"
            });
        }

        task.submissionText = submissionText;

        // Save relative file path instead of absolute Windows path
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

        // Do not expose server file path in API response
        const taskData = task.toObject();
        delete taskData.submissionFile;

        return res.status(200).json({
            success: true,
            message: "Task submitted successfully",
            task: taskData
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin views submitted tasks
const getSubmittedTasks = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;

        const tasks = await Task.find({
            tenantId: req.tenantId,
            status: "Submitted"
        }).sort({ submittedAt: -1 });

        const taskList = tasks.map(task => {
            const taskData = task.toObject();
            delete taskData.submissionFile;
            return taskData;
        });

        return res.status(200).json({
            success: true,
            totalTasks: taskList.length,
            tasks: taskList
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin approves or rejects submitted task
const reviewTask = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;

        const { decision, reviewComment } = req.body;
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
        delete taskData.submissionFile;

        return res.status(200).json({
            success: true,
            message: `Task ${decision} successfully`,
            task: taskData
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin securely downloads employee submission file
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

        // Support both old absolute paths and new relative paths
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

        if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
            return res.status(404).json({
                success: false,
                message: "File does not exist"
            });
        }

        const downloadName = path.basename(task.submissionFileName);

        return res.download(filePath, downloadName);

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Export controllers
module.exports = {
    assignTask,
    submitTask,
    getSubmittedTasks,
    reviewTask,
    downloadTaskFile
};
