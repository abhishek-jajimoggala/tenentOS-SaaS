
const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema(
    {
        roleName: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: "",
            trim: true
        },

        permissions: {
            type: [String],
            default: []
        },

        isDefault: {
            type: Boolean,
            default: false
        },

        isSystemRole: {
            type: Boolean,
            default: false
        },

        tenantId: {
            type: String,
            required: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Role name must be unique within a tenant
roleSchema.index(
    { tenantId: 1, roleName: 1 },
    { unique: true }
);

module.exports = roleSchema;
