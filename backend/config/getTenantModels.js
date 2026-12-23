
const getTenantConnection = require("./tenantDB");

const adminSchema = require("../models/adminModel");
const employeeSchema = require("../models/employeeModel");
const otpSchema = require("../models/otpModel");
const employeeCounterSchema = require("../models/employeeCounterModel");
const taskSchema = require("../models/taskModel");

// Register models in the selected company's database
const getTenantModels = (tenantId) => {
    const connection = getTenantConnection(tenantId);

    return {
        Admin: connection.models.Admin ||
            connection.model("Admin", adminSchema),

        Employee: connection.models.Employee ||
            connection.model("Employee", employeeSchema),

        OTP: connection.models.OTP ||
            connection.model("OTP", otpSchema),

        EmployeeCounter: connection.models.EmployeeCounter ||
            connection.model("EmployeeCounter", employeeCounterSchema),

        Task: connection.models.Task ||
            connection.model("Task", taskSchema)
    };
};

module.exports = getTenantModels;
