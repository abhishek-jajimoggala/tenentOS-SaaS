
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
            required: true
        },

        tenantId: {
            type: String,
            required: true
        },

        assignedBy: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        deadline: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: ["Assigned", "In Progress", "Submitted", "Approved", "Rejected", "Expired"],
            default: "Assigned"
        },
        submissionFile: {
    type: String,
    default: ""
},

submissionFileName: {
    type: String,
    default: ""
},
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },

        reviewComment: {
            type: String,
            default: ""
        },

        reviewedAt: {
            type: Date,
            default: null
        },
        submissionText: {
            type: String,
            default: ""
        },

        submittedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Each company can access only its own tasks
taskSchema.index({ tenantId: 1, employeeId: 1 });

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
