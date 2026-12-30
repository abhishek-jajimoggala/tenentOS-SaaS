
const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema(
    {
        tenantId: {
            type: String,
            required: true,
            index: true,
        },

        employeeId: {
            type: String,
            required: true,
            index: true,
        },

        employeeName: {
            type: String,
            required: true,
        },

        leaveType: {
            type: String,
            enum: [
                "Casual Leave",
                "Sick Leave",
                "Personal Leave",
                "Other"
            ],
            required: true,
        },

        fromDate: {
            type: Date,
            required: true,
        },

        toDate: {
            type: Date,
            required: true,
        },

        totalDays: {
            type: Number,
            required: true,
            min: 1,
        },

        reason: {
            type: String,
            required: true,
            trim: true,
        },

        status: {
            type: String,
            enum: ["Pending", "Approved", "Rejected"],
            default: "Pending",
            index: true,
        },

        adminComment: {
            type: String,
            default: "",
        },

        reviewedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

leaveSchema.index({
    tenantId: 1,
    employeeId: 1,
    fromDate: 1
});

// IMPORTANT: Export schema, not mongoose.model()
module.exports = leaveSchema;
