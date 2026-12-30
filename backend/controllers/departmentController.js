
const mongoose = require("mongoose");
const getTenantConnection = require("../config/tenantDB");
const getTenantModels = require("../config/getTenantModels");

// =====================================
// 1. Validate Department Head
// =====================================

const validateDepartmentHead = async (
    departmentHead,
    tenantId,
    Employee
) => {
    // Empty value means Not Assigned
    if (!departmentHead) {
        return {
            valid: true,
            employeeId: null
        };
    }

    if (!mongoose.isValidObjectId(departmentHead)) {
        return {
            valid: false,
            message: "Invalid department head ID"
        };
    }

    const employee = await Employee.findOne({
        _id: departmentHead,
        tenantId
    });

    if (!employee) {
        return {
            valid: false,
            message: "Department head employee not found"
        };
    }

    return {
        valid: true,
        employeeId: employee._id
    };
};

// =====================================
// 2. Create Department
// =====================================

const createDepartment = async (req, res) => {
    try {
        const {
            departmentName,
            description,
            departmentHead
        } = req.body;

        const tenantId = req.tenantId;

        if (
            typeof departmentName !== "string" ||
            !departmentName.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Department name is required"
            });
        }

        if (!tenantId) {
            return res.status(400).json({
                success: false,
                message: "Tenant ID is missing"
            });
        }

        const tenantConnection = await getTenantConnection(tenantId);
        const { Department, Employee } =
            getTenantModels(tenantConnection);

        const existingDepartment = await Department.findOne({
            departmentName: departmentName.trim(),
            tenantId
        });

        if (existingDepartment) {
            return res.status(400).json({
                success: false,
                message: "Department already exists"
            });
        }

        const headResult = await validateDepartmentHead(
            departmentHead,
            tenantId,
            Employee
        );

        if (!headResult.valid) {
            return res.status(400).json({
                success: false,
                message: headResult.message
            });
        }

        const department = await Department.create({
            departmentName: departmentName.trim(),
            description: description || "",
            departmentHead: headResult.employeeId,
            tenantId
        });

        return res.status(201).json({
            success: true,
            message: "Department created successfully",
            department
        });

    } catch (error) {
        console.error("Create Department Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create department"
        });
    }
};

// =====================================
// 3. Get All Departments
// =====================================

const getAllDepartments = async (req, res) => {
    try {
        const tenantId = req.tenantId;

        if (!tenantId) {
            return res.status(400).json({
                success: false,
                message: "Tenant ID is missing"
            });
        }

        const tenantConnection = await getTenantConnection(tenantId);
        const { Department } = getTenantModels(tenantConnection);

        const departments = await Department.find({ tenantId })
            .populate("departmentHead", "fullName employeeId email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: departments.length,
            departments
        });

    } catch (error) {
        console.error("Get Departments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch departments"
        });
    }
};

// =====================================
// 4. Update Department
// =====================================

const updateDepartment = async (req, res) => {
    try {
        const {
            departmentName,
            description,
            status,
            departmentHead
        } = req.body;

        const { departmentId } = req.params;
        const tenantId = req.tenantId;

        if (!tenantId) {
            return res.status(400).json({
                success: false,
                message: "Tenant ID is missing"
            });
        }

        const tenantConnection = await getTenantConnection(tenantId);
        const { Department, Employee } =
            getTenantModels(tenantConnection);

        const department = await Department.findOne({
            _id: departmentId,
            tenantId
        });

        if (!department) {
            return res.status(404).json({
                success: false,
                message: "Department not found"
            });
        }

        if (departmentName !== undefined) {
            if (
                typeof departmentName !== "string" ||
                !departmentName.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Department name cannot be empty"
                });
            }

            const duplicateDepartment = await Department.findOne({
                departmentName: departmentName.trim(),
                tenantId,
                _id: { $ne: departmentId }
            });

            if (duplicateDepartment) {
                return res.status(400).json({
                    success: false,
                    message: "Department name already exists"
                });
            }

            department.departmentName = departmentName.trim();
        }

        if (description !== undefined) {
            department.description = description;
        }

        if (status !== undefined) {
            if (!["Active", "Inactive"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid department status"
                });
            }

            department.status = status;
        }

        // Update Department Head
        if (departmentHead !== undefined) {
            const headResult = await validateDepartmentHead(
                departmentHead,
                tenantId,
                Employee
            );

            if (!headResult.valid) {
                return res.status(400).json({
                    success: false,
                    message: headResult.message
                });
            }

            department.departmentHead = headResult.employeeId;
        }

        await department.save();

        const updatedDepartment = await Department.findById(
            department._id
        ).populate(
            "departmentHead",
            "fullName employeeId email"
        );

        return res.status(200).json({
            success: true,
            message: "Department updated successfully",
            department: updatedDepartment
        });

    } catch (error) {
        console.error("Update Department Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update department"
        });
    }
};

// =====================================
// 5. Delete Department
// =====================================

const deleteDepartment = async (req, res) => {
    try {
        const { departmentId } = req.params;
        const tenantId = req.tenantId;

        if (!tenantId) {
            return res.status(400).json({
                success: false,
                message: "Tenant ID is missing"
            });
        }

        const tenantConnection = await getTenantConnection(tenantId);
        const { Department } = getTenantModels(tenantConnection);

        const department = await Department.findOneAndDelete({
            _id: departmentId,
            tenantId
        });

        if (!department) {
            return res.status(404).json({
                success: false,
                message: "Department not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Department deleted successfully"
        });

    } catch (error) {
        console.error("Delete Department Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete department",
            error: error.message
        });
    }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
    createDepartment,
    getAllDepartments,
    updateDepartment,
    deleteDepartment
};
