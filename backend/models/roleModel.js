
const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema(
    {
        roleName: {
            type: String,
            required: true,
            trim: true,
            enum: {
                values: ["Admin", "Manager", "Viewer", "Worker"],
                message: "Only Admin, Manager, Viewer and Worker roles are allowed."
            }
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

roleSchema.index(
    { tenantId: 1, roleName: 1 },
    { unique: true }
);

module.exports = roleSchema;
