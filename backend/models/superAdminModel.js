
const mongoose = require("mongoose");

const superAdminSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        role: {
    type: String,
    enum: ["SuperAdmin"],
    default: "SuperAdmin"
}
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("SuperAdmin", superAdminSchema);
