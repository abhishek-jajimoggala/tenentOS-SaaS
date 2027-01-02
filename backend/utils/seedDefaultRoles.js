
const { defaultRoles } = require("../config/rolePermissions");

const seedDefaultRoles = async (tenantConnection, tenantId) => {
    try {
        const Role =
            tenantConnection.models.Role ||
            tenantConnection.model(
                "Role",
                require("../models/roleModel")
            );

        for (const role of defaultRoles) {
            await Role.findOneAndUpdate(
                {
                    tenantId,
                    roleName: role.roleName
                },
                {
                    $set: {
                        description: role.description,
                        permissions: role.permissions,
                        isDefault: true,
                        isSystemRole: true
                    },
                    $setOnInsert: {
                        tenantId,
                        roleName: role.roleName
                    }
                },
                {
                    upsert: true,
                    new: true,
                    runValidators: true
                }
            );
        }

        console.log(
            `Four default roles seeded successfully for tenant: ${tenantId}`
        );

    } catch (error) {
        console.error("Default Role Seeding Error:", error);
        throw error;
    }
};

module.exports = seedDefaultRoles;
