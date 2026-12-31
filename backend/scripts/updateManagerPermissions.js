
const mongoose = require("mongoose");
require("dotenv").config();

const Tenant = require("../models/tenantModel");
const roleSchema = require("../models/roleModel");
const getTenantConnection = require("../config/tenantDB");
const seedDefaultRoles = require("../utils/seedDefaultRoles");

const updateManagerPermissions = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected successfully");

        const managerRole = require("../config/rolePermissions")
            .defaultRoles.find(role => role.roleName === "Manager");

        if (!managerRole) {
            throw new Error("Manager role not found in rolePermissions.js");
        }

        const tenants = await Tenant.find(
            {},
            { tenantId: 1, companyName: 1 }
        ).lean();

        console.log(`Total tenants found: ${tenants.length}`);

        for (const tenant of tenants) {
            const tenantId = tenant.tenantId;

            try {
                const tenantConnection = getTenantConnection(tenantId);

                // Create default roles if missing
                await seedDefaultRoles(tenantConnection, tenantId);

                const Role =
                    tenantConnection.models.Role ||
                    tenantConnection.model("Role", roleSchema);

                const result = await Role.updateOne(
                    {
                        tenantId,
                        roleName: "Manager"
                    },
                    {
                        $set: {
                            permissions: managerRole.permissions,
                            description: managerRole.description
                        }
                    }
                );

                const updatedManager = await Role.findOne({
                    tenantId,
                    roleName: "Manager"
                }).lean();

                console.log("\nTenant:", tenantId);
                console.log("Company:", tenant.companyName);
                console.log("Matched:", result.matchedCount);
                console.log("Modified:", result.modifiedCount);
                console.log(
                    "Permissions:",
                    updatedManager?.permissions || "Not found"
                );

            } catch (tenantError) {
                console.error(
                    `Failed for tenant ${tenantId}:`,
                    tenantError.message
                );
            }
        }

        console.log("\nManager permissions update completed");

    } catch (error) {
        console.error("Manager Permission Update Error:", error);
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }

        console.log("MongoDB connection closed");
    }
};

updateManagerPermissions();
