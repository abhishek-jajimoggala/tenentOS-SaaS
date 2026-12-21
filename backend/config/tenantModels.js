
const mongoose = require("mongoose");

const employeeSchema = require("../models/employeeModel");
const otpSchema = require("../models/otpModel");
const employeeCounterSchema = require("../models/employeeCounterModel");

// Create or reuse models on the tenant-specific connection
const getTenantModels = (tenantConnection) => {
    if (!tenantConnection) {
        throw new Error("Tenant database connection is required");
    }

    const Employee =
        tenantConnection.models.Employee ||
        tenantConnection.model("Employee", employeeSchema);

    const OTP =
        tenantConnection.models.OTP ||
        tenantConnection.model("OTP", otpSchema);

    const EmployeeCounter =
        tenantConnection.models.EmployeeCounter ||
        tenantConnection.model("EmployeeCounter", employeeCounterSchema);

    return {
        Employee,
        OTP,
        EmployeeCounter
    };
};

module.exports = getTenantModels;
