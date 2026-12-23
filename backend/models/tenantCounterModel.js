
const mongoose = require("mongoose");

const tenantCounterSchema = new mongoose.Schema({
    _id: {
        type: String,
        required: true
    },

    seq: {
        type: Number,
        default: 0
    }
});

const TenantCounter = mongoose.model(
    "TenantCounter",
    tenantCounterSchema
);

module.exports = TenantCounter;
