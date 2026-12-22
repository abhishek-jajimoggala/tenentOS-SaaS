
const express = require("express");

const router = express.Router();

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const employeeAuthMiddleware = require("../middleware/employeeAuthMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
    assignTask,
    submitTask,
    getMyTasks,
    getSubmittedTasks,
    reviewTask,
    downloadTaskFile
} = require("../controllers/taskController");

// Admin assigns task
router.post("/assign", adminAuthMiddleware, assignTask);

// Employee views assigned tasks
router.get("/my-tasks", employeeAuthMiddleware, getMyTasks);

// Employee submits task with document
router.post(
    "/submit",
    employeeAuthMiddleware,
    upload.single("submissionFile"),
    submitTask
);

// Admin views submitted tasks
router.get("/submitted", adminAuthMiddleware, getSubmittedTasks);

// Admin approves or rejects submitted task
router.patch("/:taskId/review", adminAuthMiddleware, reviewTask);

// Admin downloads employee submission file
router.get("/:taskId/download", adminAuthMiddleware, downloadTaskFile);

module.exports = router;
