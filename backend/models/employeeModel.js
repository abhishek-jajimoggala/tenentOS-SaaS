
const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
    {
        // Basic Employee Details
        fullName: {
            type: String,
            default: "",
            trim: true
        },

        username: {
            type: String,
            default: null,
            lowercase: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        employeeId: {
            type: String,
            default: null
        },

        tenantId: {
            type: String,
            required: true
        },

        role: {
    type: String,
    enum: ["Admin", "Manager", "Viewer","Worker"],
    default: "Worker",
    required: true
},

        status: {
            type: String,
            enum: ["pending", "active", "inactive"],
            default: "pending"
        },

        // Employee Profile Completion
        isProfileComplete: {
            type: Boolean,
            default: false
        },

        phoneNumber: {
            type: String,
            trim: true,
            default: ""
        },

        dateOfBirth: {
            type: Date,
            default: null
        },

        gender: {
            type: String,
            enum: ["Male", "Female", "Other", ""],
            default: ""
        },

        address: {
            type: String,
            trim: true,
            default: ""
        },

        githubUrl: {
            type: String,
            trim: true,
            default: ""
        },

        linkedinUrl: {
            type: String,
            trim: true,
            default: ""
        },

        // Optional Documents
        resume: {
            type: String,
            default: ""
        },

        profileImage: {
            type: String,
            default: ""
        },
        // Employee Notification Preferences
notificationPreferences: {
    taskUpdates: {
        type: Boolean,
        default: true
    },

    leaveUpdates: {
        type: Boolean,
        default: true
    },

    announcements: {
        type: Boolean,
        default: true
    },

    emailNotifications: {
        type: Boolean,
        default: false
    }
},

        // Admin Controlled Details
        department: {
            type: String,
            default: ""
        },

        designation: {
            type: String,
            default: ""
        },

        joiningDate: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Employee ID must be unique within a tenant
// Only generated Employee IDs are included
employeeSchema.index(
    { tenantId: 1, employeeId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            employeeId: { $type: "string" }
        }
    }
);

// Username must be unique within a tenant
// Only string usernames are included
employeeSchema.index(
    { tenantId: 1, username: 1 },
    {
        unique: true,
        partialFilterExpression: {
            username: { $type: "string" }
        }
    }
);

// Email must be unique within a tenant
employeeSchema.index(
    { tenantId: 1, email: 1 },
    { unique: true }
);

module.exports = employeeSchema;
