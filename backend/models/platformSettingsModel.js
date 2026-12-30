const mongoose = require("mongoose");

const platformSettingsSchema = new mongoose.Schema(
    {
        platformName: {
            type: String,
            default: "TenantOS"
        },
        supportEmail: {
            type: String,
            default: ""
        },
        supportPhone: {
            type: String,
            default: ""
        },
        maintenanceMode: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model(
    "PlatformSettings",
    platformSettingsSchema
);