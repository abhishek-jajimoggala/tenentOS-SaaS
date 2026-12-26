
const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true
        },

        companyName: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        mobileNumber: {
            type: String,
            required: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        tenantId: {
            type: String,
            required: true
        },

        role: {
            type: String,
            default: "Admin"
        }
    },
    {
        timestamps: true
    }
);

// =====================================
// UNIQUE INDEXES
// =====================================

// One email per tenant database
adminSchema.index(
    { email: 1 },
    { unique: true }
);

// Only one Admin per company
adminSchema.index(
    { tenantId: 1 },
    { unique: true }
);

module.exports = adminSchema;
