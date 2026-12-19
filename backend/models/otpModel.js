
const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        tenantId: {
            type: String,
            required: true
        },

        employeeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",
            default: null
        },

        adminId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            default: null
        },

        otpHash: {
            type: String,
            required: true,
            select: false
        },

        purpose: {
            type: String,
            enum: [
                "registration",
                "forgot-password",
                "admin-forgot-password"
            ],
            required: true
        },

        expiresAt: {
            type: Date,
            required: true
        },

        attempts: {
            type: Number,
            default: 0
        },

        verified: {
            type: Boolean,
            default: false
        },

        verificationStatus: {
            type: String,
            enum: ["pending", "processing", "verified"],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

otpSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

const OTP = mongoose.model("OTP", otpSchema);

module.exports = OTP;
