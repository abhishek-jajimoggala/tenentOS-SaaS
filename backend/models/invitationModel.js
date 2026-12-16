
const mongoose = require("mongoose");

const invitationSchema = new mongoose.Schema(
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

        tokenHash: {
            type: String,
            required: true,
            select: false
        },

        expiresAt: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: ["pending", "accepted", "expired", "revoked"],
            default: "pending"
        },

        role: {
            type: String,
            default: "Worker"
        },

        invitedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate pending invitations
invitationSchema.index(
    { tenantId: 1, email: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: "pending"
        }
    }
);

const Invitation = mongoose.model(
    "Invitation",
    invitationSchema
);

module.exports = Invitation;
