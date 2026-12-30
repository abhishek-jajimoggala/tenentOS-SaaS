
const authorizePermission = (requiredPermission) => {
    return async (req, res, next) => {
        try {
            // 1. Check authentication
            const isEmployee = !!req.employeeRecord;
            const isAdmin = !!req.admin;

            if (!isEmployee && !isAdmin) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required"
                });
            }

            // 2. Check tenant context
            if (!req.tenantId || !req.tenantModels?.Role) {
                return res.status(400).json({
                    success: false,
                    message: "Tenant or Role context missing"
                });
            }

            // 3. Get authenticated user's role
            const userRole = isEmployee
                ? req.employeeRecord.role
                : req.admin.role;

            // 4. Find role in current tenant
            const Role = req.tenantModels.Role;

            const role = await Role.findOne({
                tenantId: req.tenantId,
                roleName: userRole
            });

            if (!role) {
                return res.status(403).json({
                    success: false,
                    message: "Role not found"
                });
            }

            // 5. Check permission
            if (!role.permissions.includes(requiredPermission)) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied. You do not have permission."
                });
            }

            // 6. Attach permissions
            if (isEmployee) {
                req.employeePermissions = role.permissions;
            }

            if (isAdmin) {
                req.adminPermissions = role.permissions;
            }

            next();

        } catch (error) {
            console.error("Authorization Error:", error);

            return res.status(500).json({
                success: false,
                message: "Permission verification failed"
            });
        }
    };
};

module.exports = authorizePermission;
