
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const SuperAdmin = require("../models/superAdminModel");
const Tenant = require("../models/tenantModel");
const SecuritySettings = require("../models/securitySettingsModel");
const getTenantConnection = require("../config/tenantDB");
const getTenantModels = require("../config/getTenantModels");
const PlatformSettings = require("../models/platformSettingsModel");
// =====================================
// 1. Super Admin Login
// =====================================

const superAdminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "JWT secret is not configured"
            });
        }

        const superAdmin = await SuperAdmin.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!superAdmin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            superAdmin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                superAdminId: superAdmin._id,
                role: "SuperAdmin"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Super Admin login successful",
            token,
            superAdmin: {
                id: superAdmin._id,
                fullName: superAdmin.fullName,
                email: superAdmin.email,
                role: superAdmin.role
            }
        });

    } catch (error) {
        console.error("Super Admin Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// =====================================
// 2. Super Admin Dashboard
// =====================================

const superAdminDashboard = async (req, res) => {
    try {
        const superAdmin = await SuperAdmin.findById(
            req.superAdmin.superAdminId
        );

        if (!superAdmin) {
            return res.status(404).json({
                success: false,
                message: "Super Admin not found"
            });
        }

        const tenants = await Tenant.find({}).lean();

        let totalAdmins = 0;
        let totalEmployees = 0;
        let pendingLeaveRequests = 0;

        for (const tenant of tenants) {
            const tenantConnection = getTenantConnection(
                tenant.tenantId
            );

            const models = getTenantModels(tenantConnection);

            const [
                adminCount,
                employeeCount,
                leaveCount
            ] = await Promise.all([
                models.Admin.countDocuments({
                    tenantId: tenant.tenantId
                }),

                models.Employee.countDocuments({
                    tenantId: tenant.tenantId
                }),

                models.Leave.countDocuments({
                    tenantId: tenant.tenantId,
                    status: "Pending"
                })
            ]);

            totalAdmins += adminCount;
            totalEmployees += employeeCount;
            pendingLeaveRequests += leaveCount;
        }

        return res.status(200).json({
            success: true,
            message: "Super Admin Dashboard access granted",

            superAdmin: {
                id: superAdmin._id,
                fullName: superAdmin.fullName,
                email: superAdmin.email,
                role: superAdmin.role
            },

            statistics: {
                totalCompanies: tenants.length,
                totalAdmins,
                totalEmployees,
                pendingLeaveRequests
            }
        });

    } catch (error) {
        console.error("Super Admin Dashboard Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load dashboard statistics"
        });
    }
};

// =====================================
// 3. Get All Company Admins
// =====================================

const getAllAdmins = async (req, res) => {
    try {
        // Get all companies from master database
        const tenants = await Tenant.find({})
            .select("companyName tenantId subdomain status")
            .lean();

        // Fetch Admins from every tenant database
        const adminResults = await Promise.all(
            tenants.map(async (tenant) => {
                const tenantConnection = getTenantConnection(
                    tenant.tenantId
                );

                const models = getTenantModels(tenantConnection);

                const admins = await models.Admin.find({
                    tenantId: tenant.tenantId
                })
                    .select("-password")
                    .sort({ createdAt: -1 })
                    .lean();

                return admins.map((admin) => ({
                    id: admin._id,
                    fullName: admin.fullName,
                    email: admin.email,
                    mobileNumber: admin.mobileNumber,
                    companyName: tenant.companyName,
                    tenantId: tenant.tenantId,
                    subdomain: tenant.subdomain,
                    companyStatus: tenant.status,
                    role: admin.role || "Admin",
                    createdAt: admin.createdAt
                }));
            })
        );

        const allAdmins = adminResults
            .flat()
            .sort((a, b) =>
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
            );

        return res.status(200).json({
            success: true,
            message: "All company admins fetched successfully",
            totalAdmins: allAdmins.length,
            admins: allAdmins
        });

    } catch (error) {
        console.error("Get All Admins Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch company admins"
        });
    }
};


// =====================================
// 4. Get All Companies
// =====================================

const getAllCompanies = async (req, res) => {
    try {
        const companies = await Tenant.find({})
            .select(
                "companyName tenantId subdomain status theme branding companyProfile createdAt"
            )
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            message: "All companies fetched successfully",
            totalCompanies: companies.length,
            companies
        });

    } catch (error) {
        console.error("Get All Companies Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch companies"
        });
    }
};

// =====================================
// 5. Get Single Admin Details
// =====================================

const getAdminById = async (req, res) => {
    try {
        const { adminId } = req.params;
        const { tenantId } = req.query;

        if (!tenantId) {
            return res.status(400).json({
                success: false,
                message: "Tenant ID is required"
            });
        }

        const tenant = await Tenant.findOne({ tenantId });

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Company not found"
            });
        }

        const tenantConnection = getTenantConnection(tenantId);
        const models = getTenantModels(tenantConnection);

        const admin = await models.Admin.findOne({
            _id: adminId,
            tenantId
        }).select("-password").lean();

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        return res.status(200).json({
            success: true,
            admin: {
                ...admin,
                companyName: tenant.companyName,
                subdomain: tenant.subdomain,
                companyStatus: tenant.status
            }
        });

    } catch (error) {
        console.error("Get Admin Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch admin details"
        });
    }
};


// =====================================
// 6. Update Admin Details
// =====================================

const updateAdmin = async (req, res) => {
    try {
        const { adminId } = req.params;
        const { tenantId } = req.body;

        const { fullName, email, mobileNumber } = req.body;

        if (!tenantId) {
            return res.status(400).json({
                success: false,
                message: "Tenant ID is required"
            });
        }

        if (!fullName || !email || !mobileNumber) {
            return res.status(400).json({
                success: false,
                message: "Full name, email and mobile number are required"
            });
        }

        const tenant = await Tenant.findOne({ tenantId });

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Company not found"
            });
        }

        const tenantConnection = getTenantConnection(tenantId);
        const models = getTenantModels(tenantConnection);

        const admin = await models.Admin.findOne({
            _id: adminId,
            tenantId
        });

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingAdmin = await models.Admin.findOne({
            email: normalizedEmail,
            _id: { $ne: adminId }
        });

        if (existingAdmin) {
            return res.status(400).json({
                success: false,
                message: "Email already exists"
            });
        }

        admin.fullName = fullName.trim();
        admin.email = normalizedEmail;
        admin.mobileNumber = mobileNumber.trim();

        await admin.save();

        return res.status(200).json({
            success: true,
            message: "Admin details updated successfully",
            admin: {
                id: admin._id,
                fullName: admin.fullName,
                email: admin.email,
                mobileNumber: admin.mobileNumber,
                companyName: tenant.companyName,
                tenantId: admin.tenantId,
                role: admin.role
            }
        });

    } catch (error) {
        console.error("Update Admin Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update admin details"
        });
    }
};


// =====================================
// 7. Get Employees Under Admin Company
// =====================================

const getAdminEmployees = async (req, res) => {
    try {
        const { adminId } = req.params;
        const { tenantId } = req.query;

        if (!tenantId) {
            return res.status(400).json({
                success: false,
                message: "Tenant ID is required"
            });
        }

        const tenant = await Tenant.findOne({ tenantId });

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Company not found"
            });
        }

        const tenantConnection = getTenantConnection(tenantId);
        const models = getTenantModels(tenantConnection);

        const admin = await models.Admin.findOne({
            _id: adminId,
            tenantId
        });

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        const employees = await models.Employee.find({
            tenantId
        })
            .select("-password")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            companyName: tenant.companyName,
            totalEmployees: employees.length,
            employees
        });

    } catch (error) {
        console.error("Get Admin Employees Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch company employees"
        });
    }
};

// =====================================
// 8. Get All Employees Across Companies
// =====================================

const getAllEmployees = async (req, res) => {
    try {
        // Get all companies from master database
        const tenants = await Tenant.find({})
            .select("companyName tenantId subdomain status")
            .lean();

        // Fetch employees from every tenant database
        const employeeResults = await Promise.all(
            tenants.map(async (tenant) => {
                const tenantConnection = getTenantConnection(
                    tenant.tenantId
                );

                const models = getTenantModels(tenantConnection);

                const employees = await models.Employee.find({
                    tenantId: tenant.tenantId
                })
                    .select("-password")
                    .sort({ createdAt: -1 })
                    .lean();

                return employees.map((employee) => ({
                    ...employee,
                    companyName: tenant.companyName,
                    tenantId: tenant.tenantId,
                    subdomain: tenant.subdomain,
                    companyStatus: tenant.status
                }));
            })
        );

        const allEmployees = employeeResults
            .flat()
            .sort((a, b) =>
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
            );

        return res.status(200).json({
            success: true,
            message: "All company employees fetched successfully",
            totalEmployees: allEmployees.length,
            employees: allEmployees
        });

    } catch (error) {
        console.error("Get All Employees Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch all employees"
        });
    }
};

// =====================================
// GET ALL LEAVE REQUESTS - SUPER ADMIN
// =====================================

const getAllLeaveRequests = async (req, res) => {
    try {
        const tenants = await Tenant.find({})
            .select("companyName tenantId subdomain status")
            .lean();

        const leaveResults = await Promise.all(
            tenants.map(async (tenant) => {
                const tenantConnection = getTenantConnection(tenant.tenantId);
                const models = getTenantModels(tenantConnection);

                const leaves = await models.Leave.find({
                    tenantId: tenant.tenantId
                })
                    .sort({ createdAt: -1 })
                    .lean();

                return leaves.map((leave) => ({
                    ...leave,
                    companyName: tenant.companyName,
                    tenantId: tenant.tenantId,
                    subdomain: tenant.subdomain,
                    companyStatus: tenant.status
                }));
            })
        );

        const allLeaves = leaveResults
            .flat()
            .sort((a, b) =>
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
            );

        return res.status(200).json({
            success: true,
            message: "All leave requests fetched successfully",
            totalLeaves: allLeaves.length,
            leaves: allLeaves
        });

    } catch (error) {
        console.error("Get All Leave Requests Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch leave requests"
        });
    }
};

// =====================================
// GET ALL TASKS - SUPER ADMIN
// =====================================

const getAllTasks = async (req, res) => {
    try {
        const tenants = await Tenant.find({})
            .select("companyName tenantId subdomain status")
            .lean();

        const taskResults = await Promise.all(
            tenants.map(async (tenant) => {
                const tenantConnection = getTenantConnection(tenant.tenantId);
                const models = getTenantModels(tenantConnection);

                const tasks = await models.Task.find({
                    tenantId: tenant.tenantId
                })
                    .populate(
                        "assignedTo",
                        "fullName employeeId email"
                    )
                    .sort({ createdAt: -1 })
                    .lean();

                return tasks.map((task) => ({
                    ...task,
                    companyName: tenant.companyName,
                    tenantId: tenant.tenantId,
                    subdomain: tenant.subdomain,
                    companyStatus: tenant.status,
                    hasSubmissionFile: !!task.submissionFile,
                    submissionHistory: (task.submissionHistory || []).map(
                        (item) => ({
                            ...item,
                            hasSubmissionFile: !!item.submissionFile,
                            submissionFile: undefined
                        })
                    ),
                    submissionFile: undefined
                }));
            })
        );

        const allTasks = taskResults
            .flat()
            .sort((a, b) =>
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
            );

        return res.status(200).json({
            success: true,
            message: "All company tasks fetched successfully",
            totalTasks: allTasks.length,
            tasks: allTasks
        });

    } catch (error) {
        console.error("Get All Tasks Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch all company tasks"
        });
    }
};

// =====================================
// SUPER ADMIN REPORTS
// =====================================

const getSuperAdminReports = async (req, res) => {
    try {
        const tenants = await Tenant.find({})
            .select("companyName tenantId subdomain status createdAt")
            .lean();

        let totalAdmins = 0;
        let totalEmployees = 0;
        let totalTasks = 0;
        let totalLeaves = 0;

        const companyReports = [];

        const employeeStatus = {
            active: 0,
            inactive: 0,
            pending: 0
        };

        const taskStatus = {
            Assigned: 0,
            "In Progress": 0,
            Submitted: 0,
            Approved: 0,
            Rejected: 0,
            Expired: 0
        };

        const leaveStatus = {
            Pending: 0,
            Approved: 0,
            Rejected: 0
        };

        const leaveTypes = {};
        const departments = {};

        const monthlyEmployees = {};
        const monthlyTasks = {};

        // Last 12 months
        const twelveMonthsAgo = new Date();
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
        twelveMonthsAgo.setDate(1);
        twelveMonthsAgo.setHours(0, 0, 0, 0);

        for (const tenant of tenants) {
            const tenantConnection = getTenantConnection(
                tenant.tenantId
            );

            const models = getTenantModels(tenantConnection);

            const [
                adminCount,
                employeeCount,
                taskCount,
                leaveCount,
                employees,
                tasks,
                leaves,
                employeeTrends,
                taskTrends
            ] = await Promise.all([
                models.Admin.countDocuments({
                    tenantId: tenant.tenantId
                }),

                models.Employee.countDocuments({
                    tenantId: tenant.tenantId
                }),

                models.Task.countDocuments({
                    tenantId: tenant.tenantId
                }),

                models.Leave.countDocuments({
                    tenantId: tenant.tenantId
                }),

                models.Employee.find({
                    tenantId: tenant.tenantId
                })
                    .select("status department")
                    .lean(),

                models.Task.find({
                    tenantId: tenant.tenantId
                })
                    .select("status")
                    .lean(),

                models.Leave.find({
                    tenantId: tenant.tenantId
                })
                    .select("status leaveType")
                    .lean(),

                models.Employee.aggregate([
                    {
                        $match: {
                            tenantId: tenant.tenantId,
                            createdAt: { $gte: twelveMonthsAgo }
                        }
                    },
                    {
                        $group: {
                            _id: {
                                $dateToString: {
                                    format: "%Y-%m",
                                    date: "$createdAt"
                                }
                            },
                            count: { $sum: 1 }
                        }
                    }
                ]),

                models.Task.aggregate([
                    {
                        $match: {
                            tenantId: tenant.tenantId,
                            createdAt: { $gte: twelveMonthsAgo }
                        }
                    },
                    {
                        $group: {
                            _id: {
                                $dateToString: {
                                    format: "%Y-%m",
                                    date: "$createdAt"
                                }
                            },
                            count: { $sum: 1 }
                        }
                    }
                ])
            ]);

            totalAdmins += adminCount;
            totalEmployees += employeeCount;
            totalTasks += taskCount;
            totalLeaves += leaveCount;

            // Employee status and department statistics
            employees.forEach((employee) => {
                const status = employee.status || "pending";

                if (employeeStatus[status] !== undefined) {
                    employeeStatus[status]++;
                }

                const department =
                    employee.department?.trim() || "Unassigned";

                departments[department] =
                    (departments[department] || 0) + 1;
            });

            // Task status statistics
            tasks.forEach((task) => {
                if (taskStatus[task.status] !== undefined) {
                    taskStatus[task.status]++;
                }
            });

            // Leave statistics
            leaves.forEach((leave) => {
                if (leaveStatus[leave.status] !== undefined) {
                    leaveStatus[leave.status]++;
                }

                const type = leave.leaveType || "Other";

                leaveTypes[type] =
                    (leaveTypes[type] || 0) + 1;
            });

            // Monthly employee registration
            employeeTrends.forEach((item) => {
                monthlyEmployees[item._id] =
                    (monthlyEmployees[item._id] || 0) + item.count;
            });

            // Monthly task creation
            taskTrends.forEach((item) => {
                monthlyTasks[item._id] =
                    (monthlyTasks[item._id] || 0) + item.count;
            });

            // Company-wise report
            companyReports.push({
                companyName: tenant.companyName,
                tenantId: tenant.tenantId,
                subdomain: tenant.subdomain,
                companyStatus: tenant.status,
                totalAdmins: adminCount,
                totalEmployees: employeeCount,
                totalTasks: taskCount,
                totalLeaves: leaveCount
            });
        }

        return res.status(200).json({
            success: true,
            message: "Super Admin reports fetched successfully",

            overall: {
                totalCompanies: tenants.length,
                totalAdmins,
                totalEmployees,
                totalTasks,
                totalLeaves
            },

            companyReports,

            employeeStatus,

            taskStatus,

            leaveStatus,

            leaveTypes,

            departments,

            monthlyEmployees,

            monthlyTasks
        });

    } catch (error) {
        console.error("Super Admin Reports Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to generate Super Admin reports"
        });
    }
};

// =====================================
// 14. Update Super Admin Profile
// =====================================

const updateSuperAdminProfile = async (req, res) => {
    try {
        const { fullName, email } = req.body;

        if (!fullName || !email) {
            return res.status(400).json({
                success: false,
                message: "Full name and email are required"
            });
        }

        const superAdmin = await SuperAdmin.findById(
            req.superAdmin.superAdminId
        );

        if (!superAdmin) {
            return res.status(404).json({
                success: false,
                message: "Super Admin not found"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingAdmin = await SuperAdmin.findOne({
            email: normalizedEmail,
            _id: { $ne: superAdmin._id }
        });

        if (existingAdmin) {
            return res.status(400).json({
                success: false,
                message: "Email already exists"
            });
        }

        superAdmin.fullName = fullName.trim();
        superAdmin.email = normalizedEmail;

        await superAdmin.save();

        return res.status(200).json({
            success: true,
            message: "Super Admin profile updated successfully",
            superAdmin: {
                id: superAdmin._id,
                fullName: superAdmin.fullName,
                email: superAdmin.email,
                role: superAdmin.role
            }
        });

    } catch (error) {
        console.error("Update Super Admin Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update Super Admin profile"
        });
    }
};

// =====================================
// 15. Change Super Admin Password
// =====================================

const changeSuperAdminPassword = async (req, res) => {
    try {
        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All password fields are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New password and confirm password do not match"
            });
        }

        const superAdmin = await SuperAdmin.findById(
            req.superAdmin.superAdminId
        ).select("+password");

        if (!superAdmin) {
            return res.status(404).json({
                success: false,
                message: "Super Admin not found"
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            superAdmin.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        superAdmin.password = hashedPassword;

        await superAdmin.save();

        return res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error("Change Super Admin Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to change password"
        });
    }
};
// Get Platform Settings
const getPlatformSettings = async (req, res) => {
    try {
        let settings = await PlatformSettings.findOne();

        if (!settings) {
            settings = await PlatformSettings.create({});
        }

        res.status(200).json({
            success: true,
            settings
        });
    } catch (error) {
        console.error("Get Platform Settings Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch platform settings"
        });
    }
};


// Update Platform Settings
const updatePlatformSettings = async (req, res) => {
    try {
        const {
            platformName,
            supportEmail,
            supportPhone,
            maintenanceMode
        } = req.body;

        let settings = await PlatformSettings.findOne();

        if (!settings) {
            settings = new PlatformSettings();
        }

        settings.platformName = platformName;
        settings.supportEmail = supportEmail;
        settings.supportPhone = supportPhone;
        settings.maintenanceMode = maintenanceMode;

        await settings.save();

        res.status(200).json({
            success: true,
            message: "Platform settings updated successfully",
            settings
        });
    } catch (error) {
        console.error("Update Platform Settings Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update platform settings"
        });
    }
};
// Get Security Settings
const getSecuritySettings = async (req, res) => {
    try {
        let settings = await SecuritySettings.findOne();

        if (!settings) {
            settings = await SecuritySettings.create({});
        }

        res.status(200).json({
            success: true,
            settings
        });
    } catch (error) {
        console.error("Get Security Settings Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch security settings"
        });
    }
};


// Update Security Settings
const updateSecuritySettings = async (req, res) => {
    try {
        const {
            maxLoginAttempts,
            lockoutDurationMinutes,
            sessionTimeoutMinutes,
            requireStrongPasswords
        } = req.body;

        if (
            maxLoginAttempts < 1 ||
            lockoutDurationMinutes < 1 ||
            sessionTimeoutMinutes < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Security values must be greater than zero"
            });
        }

        let settings = await SecuritySettings.findOne();

        if (!settings) {
            settings = new SecuritySettings();
        }

        settings.maxLoginAttempts = maxLoginAttempts;
        settings.lockoutDurationMinutes = lockoutDurationMinutes;
        settings.sessionTimeoutMinutes = sessionTimeoutMinutes;
        settings.requireStrongPasswords = requireStrongPasswords;

        await settings.save();

        res.status(200).json({
            success: true,
            message: "Security settings updated successfully",
            settings
        });
    } catch (error) {
        console.error("Update Security Settings Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update security settings"
        });
    }
};
// =====================================
// Export Functions
// =====================================

module.exports = {
    superAdminLogin,
    superAdminDashboard,
    getAllAdmins,
    getAllCompanies,
    getAdminById,
    updateAdmin,
    getAdminEmployees,
    getAllEmployees,
    getAllLeaveRequests,
    getAllTasks,
    getSuperAdminReports,
    updateSuperAdminProfile,
    changeSuperAdminPassword,
    getPlatformSettings,
updatePlatformSettings,
getSecuritySettings,
updateSecuritySettings
};
