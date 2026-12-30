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
                    tenantId: tenantId,
                    roleName: role.roleName
                },
                {
                    $setOnInsert: {
                        ...role,
                        tenantId: tenantId
                    }
                },
                {
                    upsert: true,
                    new: true
                }
            );
        }

        console.log(
            `Default roles created for tenant: ${tenantId}`
        );

    } catch (error) {
        console.error("Default Role Seeding Error:", error);
        throw error;
    }
};

module.exports = seedDefaultRoles;