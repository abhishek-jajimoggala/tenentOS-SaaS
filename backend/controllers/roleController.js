
const { permissions } = require("../config/rolePermissions");

// =====================================
// 1. GET ALL ROLES
// =====================================
const getAllRoles = async (req, res) => {
    try {
        const Role = req.tenantModels.Role;

        const roles = await Role.find({
            tenantId: req.tenantId
        }).sort({ roleName: 1 });

        return res.status(200).json({
            success: true,
            count: roles.length,
            roles
        });

    } catch (error) {
        console.error("Get Roles Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch roles"
        });
    }
};

// =====================================
// 2. CREATE CUSTOM ROLE
// =====================================
const createRole = async (req, res) => {
    try {
        const Role = req.tenantModels.Role;

        const { roleName, description, permissions: rolePermissions } = req.body;

        if (!roleName || typeof roleName !== "string" || !roleName.trim()) {
            return res.status(400).json({
                success: false,
                message: "Role name is required"
            });
        }

        if (
            !Array.isArray(rolePermissions) ||
            !rolePermissions.every(permission =>
                Object.values(permissions).includes(permission)
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid permissions provided"
            });
        }

        const normalizedRoleName = roleName.trim();

        const existingRole = await Role.findOne({
            tenantId: req.tenantId,
            roleName: normalizedRoleName
        });

        if (existingRole) {
            return res.status(409).json({
                success: false,
                message: "Role name already exists"
            });
        }

        const role = await Role.create({
            roleName: normalizedRoleName,
            description: description || "",
            permissions: rolePermissions,
            tenantId: req.tenantId,
            isDefault: false,
            isSystemRole: false,
            createdBy: req.admin.adminId
        });

        return res.status(201).json({
            success: true,
            message: "Custom role created successfully",
            role
        });

    } catch (error) {
        console.error("Create Role Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create role"
        });
    }
};

// =====================================
// 3. UPDATE CUSTOM ROLE
// =====================================
const updateRole = async (req, res) => {
    try {
        const Role = req.tenantModels.Role;

        const { id } = req.params;
        const { roleName, description, permissions: rolePermissions } = req.body;

        const role = await Role.findOne({
            _id: id,
            tenantId: req.tenantId
        });

        if (!role) {
            return res.status(404).json({
                success: false,
                message: "Role not found"
            });
        }

        if (role.isSystemRole) {
            return res.status(403).json({
                success: false,
                message: "Default system roles cannot be modified"
            });
        }

        if (roleName !== undefined) {
            if (typeof roleName !== "string" || !roleName.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Valid role name is required"
                });
            }

            const normalizedRoleName = roleName.trim();

            const duplicateRole = await Role.findOne({
                tenantId: req.tenantId,
                roleName: normalizedRoleName,
                _id: { $ne: id }
            });

            if (duplicateRole) {
                return res.status(409).json({
                    success: false,
                    message: "Role name already exists"
                });
            }

            role.roleName = normalizedRoleName;
        }

        if (description !== undefined) {
            role.description = description;
        }

        if (rolePermissions !== undefined) {
            if (
                !Array.isArray(rolePermissions) ||
                !rolePermissions.every(permission =>
                    Object.values(permissions).includes(permission)
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid permissions provided"
                });
            }

            role.permissions = rolePermissions;
        }

        await role.save();

        return res.status(200).json({
            success: true,
            message: "Role updated successfully",
            role
        });

    } catch (error) {
        console.error("Update Role Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update role"
        });
    }
};

// =====================================
// 4. DELETE CUSTOM ROLE
// =====================================
const deleteRole = async (req, res) => {
    try {
        const Role = req.tenantModels.Role;
        const { id } = req.params;

        const role = await Role.findOne({
            _id: id,
            tenantId: req.tenantId
        });

        if (!role) {
            return res.status(404).json({
                success: false,
                message: "Role not found"
            });
        }

        if (role.isSystemRole) {
            return res.status(403).json({
                success: false,
                message: "Default system roles cannot be deleted"
            });
        }

        const Employee = req.tenantModels.Employee;

        const assignedEmployees = await Employee.countDocuments({
            tenantId: req.tenantId,
            role: role.roleName
        });

        if (assignedEmployees > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete role. Employees are assigned to this role."
            });
        }

        await role.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Custom role deleted successfully"
        });

    } catch (error) {
        console.error("Delete Role Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete role"
        });
    }
};

module.exports = {
    getAllRoles,
    createRole,
    updateRole,
    deleteRole
};
