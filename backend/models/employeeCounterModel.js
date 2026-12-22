
const mongoose = require("mongoose");

const employeeCounterSchema = new mongoose.Schema({
    _id: {
        type: String,
        required: true
    },

    seq: {
        type: Number,
        default: 0
    }
});

module.exports = employeeCounterSchema;
