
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
            required: true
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

adminSchema.index(
    { tenantId: 1 },
    { unique: true }
);

const Admin = mongoose.model("Admin", adminSchema);

module.exports = Admin;
