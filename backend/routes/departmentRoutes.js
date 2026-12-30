
const express = require("express");
const router = express.Router();

const {
    createDepartment,
    getAllDepartments,
    updateDepartment,
    deleteDepartment
} = require("../controllers/departmentController");

const adminAuthMiddleware = require("../middleware/adminAuthMiddleware");

// Admin authentication
router.use(adminAuthMiddleware);

// Department APIs
router.post("/", createDepartment);
router.get("/", getAllDepartments);
router.put("/:departmentId", updateDepartment);
router.delete("/:departmentId", deleteDepartment);

module.exports = router;
