
const mongoose = require("mongoose");

// =====================================
// NOTIFICATION SCHEMA
// =====================================

const notificationSchema = new mongoose.Schema(
    {
        // Company Tenant ID (Example: TENT-0001)
        tenantId: {
            type: String,
            required: true,
            index: true,
        },

        // Employee MongoDB ID or Admin ID
        recipientId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            index: true,
        },

        // Notification recipient role
        recipientRole: {
            type: String,
            enum: [
                "Employee",
                "Admin",
                "Manager",
                "Head Admin",
            ],
            required: true,
        },

        // Notification heading
        title: {
            type: String,
            required: true,
            trim: true,
        },

        // Notification description
        message: {
            type: String,
            required: true,
            trim: true,
        },

        // Notification category
        type: {
            type: String,
            enum: [
                "TASK_ASSIGNED",
                "DEADLINE_REMINDER",
                "TASK_SUBMITTED",
                "TASK_APPROVED",
                "TASK_REJECTED",
                "LEAVE_REQUEST",
                "LEAVE_APPROVED",
                "LEAVE_REJECTED",
                "ATTENDANCE_MARKED",
                "ATTENDANCE_UPDATED",
                "GENERAL",
            ],
            default: "GENERAL",
            index: true,
        },

        // Related Task / Leave / Attendance ID
        relatedId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null,
        },

        relatedModel: {
            type: String,
            enum: [
                "Task",
                "Leave",
                "Attendance",
                null,
            ],
            default: null,
        },

        // Read / Unread status
        isRead: {
            type: Boolean,
            default: false,
            index: true,
        },

        readAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// =====================================
// COMPOUND INDEX
// =====================================

notificationSchema.index({
    tenantId: 1,
    recipientId: 1,
    recipientRole: 1,
    isRead: 1,
    createdAt: -1,
});

// =====================================
// EXPORT MODEL
// =====================================

module.exports = notificationSchema;
