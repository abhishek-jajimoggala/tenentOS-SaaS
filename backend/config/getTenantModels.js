
const employeeSchema = require("../models/employeeModel");
const otpSchema = require("../models/otpModel");
const employeeCounterSchema = require("../models/employeeCounterModel");
const leaveSchema = require("../models/leaveModel");
const notificationSchema = require("../models/notificationModel");
const taskSchema = require("../models/taskModel");
const adminSchema = require("../models/adminModel");
const departmentSchema = require("../models/departmentModel");
const roleSchema = require("../models/roleModel");

// =====================================
// GET TENANT-SPECIFIC MODELS
// =====================================

const getTenantModels = (tenantConnection) => {
    if (
        !tenantConnection ||
        !tenantConnection.models
    ) {
        throw new Error(
            "Valid tenant database connection is required"
        );
    }

    const Employee =
        tenantConnection.models.Employee ||
        tenantConnection.model("Employee", employeeSchema);

    const OTP =
        tenantConnection.models.OTP ||
        tenantConnection.model("OTP", otpSchema);

    const EmployeeCounter =
        tenantConnection.models.EmployeeCounter ||
        tenantConnection.model(
            "EmployeeCounter",
            employeeCounterSchema
        );

    const Leave =
        tenantConnection.models.Leave ||
        tenantConnection.model("Leave", leaveSchema);

    const Notification =
        tenantConnection.models.Notification ||
        tenantConnection.model("Notification", notificationSchema);

    const Task =
        tenantConnection.models.Task ||
        tenantConnection.model("Task", taskSchema);

    const Admin =
        tenantConnection.models.Admin ||
        tenantConnection.model("Admin", adminSchema);

    const Department =
        tenantConnection.models.Department ||
        tenantConnection.model("Department", departmentSchema);

    const Role =
        tenantConnection.models.Role ||
        tenantConnection.model("Role", roleSchema);

    return {
        Employee,
        OTP,
        EmployeeCounter,
        Leave,
        Notification,
        Task,
        Admin,
        Department,
        Role
    };
};

module.exports = getTenantModels;
