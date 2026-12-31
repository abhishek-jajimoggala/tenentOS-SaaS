
require("dotenv").config();

const mongoose = require("mongoose");
const getTenantConnection = require("./config/tenantDB");
const RoleSchema = require("./models/roleModel");

const updateWiproViewer = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected");

        const tenantId = "TENT-0002";
        const tenantConnection = getTenantConnection(tenantId);

        const Role =
            tenantConnection.models.Role ||
            tenantConnection.model("Role", RoleSchema);

        const updatedRole = await Role.findOneAndUpdate(
            {
                tenantId,
                roleName: "Viewer"
            },
            {
                $set: {
                    description: "Read-only access to employee details",
                    permissions: ["view_employees"]
                }
            },
            {
                new: true
            }
        );

        if (!updatedRole) {
            console.log("Viewer role not found for Wipro");
            return;
        }

        console.log("Wipro Viewer role updated successfully");
        console.log("Role:", updatedRole.roleName);
        console.log("Permissions:", updatedRole.permissions);

    } catch (error) {
        console.error("Viewer Update Error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

updateWiproViewer();
