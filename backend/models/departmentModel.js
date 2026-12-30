
const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
    {
        departmentName: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            default: ""
        },
        departmentHead: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",
            default: null
        },
        status: {
            type: String,
            enum: ["Active", "Inactive"],
            default: "Active"
        },
        tenantId: {
            type: String,
            required: true
        }
    },
    { timestamps: true }
);

departmentSchema.index(
    { tenantId: 1, departmentName: 1 },
    { unique: true }
);

module.exports = departmentSchema;
