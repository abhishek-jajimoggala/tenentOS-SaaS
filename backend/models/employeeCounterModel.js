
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

const EmployeeCounter = mongoose.model(
    "EmployeeCounter",
    employeeCounterSchema
);

module.exports = EmployeeCounter;
