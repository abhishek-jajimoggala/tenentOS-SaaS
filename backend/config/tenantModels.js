
const employeeSchema = require("../models/employeeModel");
const otpSchema = require("../models/otpModel");
const employeeCounterSchema = require("../models/employeeCounterModel");
const leaveSchema = require("../models/leaveModel");
const adminSchema = require("../models/adminModel");

// =====================================
// GET TENANT-SPECIFIC MODELS
// =====================================

const getTenantModels = (tenantConnection) => {
    if (!tenantConnection) {
        throw new Error("Tenant database connection is required");
    }

    // Employee Model
    const Employee =
        tenantConnection.models.Employee ||
        tenantConnection.model("Employee", employeeSchema);

    // OTP Model
    const OTP =
        tenantConnection.models.OTP ||
        tenantConnection.model("OTP", otpSchema);

    // Employee Counter Model
    const EmployeeCounter =
        tenantConnection.models.EmployeeCounter ||
        tenantConnection.model("EmployeeCounter", employeeCounterSchema);

    // Leave Model
    const Leave =
        tenantConnection.models.Leave ||
        tenantConnection.model("Leave", leaveSchema);

    // Admin Model
    const Admin =
        tenantConnection.models.Admin ||
        tenantConnection.model("Admin", adminSchema);

    return {
        Employee,
        OTP,
        EmployeeCounter,
        Leave,
        Admin
    };
};

module.exports = getTenantModels;
