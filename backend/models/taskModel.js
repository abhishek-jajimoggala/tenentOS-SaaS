
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",
            required: true
        },

        employeeId: {
            type: String,
            required: true,
            trim: true
        },

        tenantId: {
            type: String,
            required: true,
            trim: true
        },

        assignedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true
        },

        deadline: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: [
                "Assigned",
                "In Progress",
                "Submitted",
                "Approved",
                "Rejected",
                "Expired"
            ],
            default: "Assigned"
        },

        submissionText: {
            type: String,
            default: ""
        },

        submissionFile: {
            type: String,
            default: ""
        },

        submissionFileName: {
            type: String,
            default: ""
        },

        submittedAt: {
            type: Date,
            default: null
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            default: null
        },

        reviewComment: {
            type: String,
            default: ""
        },

        reviewedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Tenant + employee task lookup index
taskSchema.index({
    tenantId: 1,
    assignedTo: 1,
    createdAt: -1
});

// Tenant + status lookup index for Admin
taskSchema.index({
    tenantId: 1,
    status: 1,
    submittedAt: -1
});

module.exports = taskSchema;
