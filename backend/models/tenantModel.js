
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

        // Company Theme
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

        // Company Branding
        branding: {
            primaryColor: {
                type: String,
                default: "#2563eb"
            },

            logoUrl: {
                type: String,
                default: ""
            }
        },

        // =====================================
        // Company Profile
        // =====================================

        companyProfile: {
            description: {
                type: String,
                default: "",
                trim: true
            },

            industry: {
                type: String,
                default: "",
                trim: true
            },

            website: {
                type: String,
                default: "",
                trim: true
            },

            companyEmail: {
                type: String,
                default: "",
                trim: true,
                lowercase: true
            },

            contactNumber: {
                type: String,
                default: "",
                trim: true
            },

            address: {
                type: String,
                default: "",
                trim: true
            },

            city: {
                type: String,
                default: "",
                trim: true
            },

            state: {
                type: String,
                default: "",
                trim: true
            },

            country: {
                type: String,
                default: "",
                trim: true
            }
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Tenant", tenantSchema);
