
const { permissions } = require("../config/rolePermissions");

const ALLOWED_ROLES = ["Admin", "Manager", "Viewer", "Worker"];

// =====================================
// 1. GET ALL ALLOWED ROLES
// =====================================
const getAllRoles = async (req, res) => {
    try {
        const Role = req.tenantModels.Role;

        const roles = await Role.find({
            tenantId: req.tenantId,
            roleName: { $in: ALLOWED_ROLES }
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
// 2. CREATE ROLE - DISABLED
// =====================================
const createRole = async (req, res) => {
    return res.status(403).json({
        success: false,
        message: "Custom roles are disabled. Only Admin, Manager, Viewer and Worker roles are allowed."
    });
};

// =====================================
// 3. UPDATE ALLOWED SYSTEM ROLE
// =====================================
const updateRole = async (req, res) => {
    try {
        const Role = req.tenantModels.Role;
        const { id } = req.params;

        const { description, permissions: rolePermissions } = req.body;

        const role = await Role.findOne({
            _id: id,
            tenantId: req.tenantId,
            roleName: { $in: ALLOWED_ROLES }
        });

        if (!role) {
            return res.status(404).json({
                success: false,
                message: "Allowed system role not found"
            });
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

            role.permissions = [...new Set(rolePermissions)];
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
// 4. DELETE ROLE - DISABLED
// =====================================
const deleteRole = async (req, res) => {
    return res.status(403).json({
        success: false,
        message: "System roles cannot be deleted."
    });
};

module.exports = {
    getAllRoles,
    createRole,
    updateRole,
    deleteRole
};
