
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const SuperAdmin = require("../models/superAdminModel");
const Tenant = require("../models/tenantModel");

const getTenantConnection = require("../config/tenantDB");
const getTenantModels = require("../config/getTenantModels");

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
// Export Functions
// =====================================

module.exports = {
    superAdminLogin,
    superAdminDashboard,
    getAllAdmins
};
