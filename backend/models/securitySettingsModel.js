
const mongoose = require("mongoose");

const securitySettingsSchema = new mongoose.Schema(
    {
        maxLoginAttempts: {
            type: Number,
            default: 5
        },
        lockoutDurationMinutes: {
            type: Number,
            default: 15
        },
        sessionTimeoutMinutes: {
            type: Number,
            default: 30
        },
        requireStrongPasswords: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model(
    "SecuritySettings",
    securitySettingsSchema
);
