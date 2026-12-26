
const express = require("express");

const router = express.Router();

// =====================================
// MIDDLEWARE IMPORTS
// =====================================

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");
const employeeAuthMiddleware = require("../middleware/employeeAuthMiddleware");
const upload = require("../middleware/uploadMiddleware");

// =====================================
// CONTROLLER IMPORTS
// =====================================

const {
    assignTask,
    submitTask,
    getMyTasks,
    getSubmittedTasks,
    getAllTasks,
    reviewTask,
    downloadTaskFile
} = require("../controllers/taskController");

// =====================================
// ADMIN ASSIGNS TASK
// POST /api/tasks/assign
// =====================================

router.post(
    "/assign",
    adminAuthMiddleware,
    assignTask
);

// =====================================
// ADMIN VIEWS ALL COMPANY TASKS
// GET /api/tasks/all
// =====================================

router.get(
    "/all",
    adminAuthMiddleware,
    getAllTasks
);

// =====================================
// ADMIN VIEWS SUBMITTED TASKS
// GET /api/tasks/submitted
// =====================================

router.get(
    "/submitted",
    adminAuthMiddleware,
    getSubmittedTasks
);

// =====================================
// ADMIN VIEWS TASK REPORTS
// GET /api/tasks/report
// =====================================

router.get(
    "/report",
    adminAuthMiddleware,
    getAllTasks
);

// =====================================
// EMPLOYEE VIEWS ASSIGNED TASKS
// GET /api/tasks/my-tasks
// =====================================

router.get(
    "/my-tasks",
    employeeAuthMiddleware,
    getMyTasks
);

// =====================================
// EMPLOYEE SUBMITS TASK
// POST /api/tasks/submit
// =====================================

router.post(
    "/submit",
    employeeAuthMiddleware,
    upload.single("submissionFile"),
    submitTask
);

// =====================================
// ADMIN REVIEWS TASK
// APPROVE / REJECT / ALLOW RESUBMISSION
// PATCH /api/tasks/:taskId/review
// =====================================

router.patch(
    "/:taskId/review",
    adminAuthMiddleware,
    reviewTask
);

// =====================================
// ADMIN DOWNLOADS TASK SUBMISSION
// GET /api/tasks/:taskId/download
// =====================================

router.get(
    "/:taskId/download",
    adminAuthMiddleware,
    downloadTaskFile
);

// =====================================
// EXPORT ROUTER
// =====================================

module.exports = router;
