
const mongoose = require("mongoose");

// =====================================
// EMPLOYEE SUBMISSION HISTORY
// =====================================

const submissionHistorySchema = new mongoose.Schema(
    {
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

        submissionFileType: {
            type: String,
            default: ""
        },

        submissionFileSize: {
            type: Number,
            default: 0
        },

        submittedAt: {
            type: Date,
            default: Date.now
        },

        attemptNumber: {
            type: Number,
            required: true
        }
    },
    {
        _id: true
    }
);

// =====================================
// TASK SCHEMA
// =====================================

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

        // Admin who assigned the task
        assignedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            default: null
        },

        // Manager / Employee who assigned the task
        assignedByEmployee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",
            default: null
        },

        // =====================================
        // TASK DEADLINE
        // =====================================

        deadline: {
            type: Date,
            required: true,
            validate: {
                validator: function (value) {
                    return value instanceof Date &&
                        !isNaN(value.getTime());
                },
                message: "Valid task deadline is required"
            }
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

        // =====================================
        // RESUBMISSION PERMISSION
        // =====================================

        resubmissionAllowed: {
            type: Boolean,
            default: false
        },

        resubmissionCount: {
            type: Number,
            default: 0,
            min: 0
        },

        submissionHistory: {
            type: [submissionHistorySchema],
            default: []
        },

        // =====================================
        // LATEST EMPLOYEE SUBMISSION
        // =====================================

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

        submissionFileType: {
            type: String,
            default: ""
        },

        submissionFileSize: {
            type: Number,
            default: 0
        },

        submittedAt: {
            type: Date,
            default: null
        },

        // =====================================
        // ADMIN REVIEW
        // =====================================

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

// =====================================
// INDEXES
// =====================================

taskSchema.index({
    tenantId: 1,
    assignedTo: 1,
    createdAt: -1
});

taskSchema.index({
    tenantId: 1,
    status: 1,
    submittedAt: -1
});

// =====================================
// EXPORT
// =====================================

module.exports = taskSchema;
