const mongoose = require("mongoose");

const tenantSchema = new mongoose.Schema(
    {
        companyName: {
            type: String,
            required: true,
            trim: true
        },

        tenantId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        subdomain: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        // Tenant-specific database mapping
        dbName: {
            type: String,
            required: true,
            trim: true
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        },

        theme: {
            type: String,
            enum: [
                "blue",
                "red",
                "purple",
                "green",
                "orange",
                "teal",
                "dark"
            ],
            default: "blue"
        },

        branding: {
            primaryColor: {
                type: String,
                default: "#2563eb"
            },

            logoUrl: {
                type: String,
                default: ""
            }
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Tenant", tenantSchema);