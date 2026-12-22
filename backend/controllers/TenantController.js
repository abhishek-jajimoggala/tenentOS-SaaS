
const Tenant = require("../models/tenantModel");
const TenantCounter = require("../models/tenantCounterModel");

// =====================================
// 1. Create New Tenant
// =====================================

const createTenant = async (req, res) => {
    try {
        let { companyName, subdomain } = req.body;

        if (
            typeof companyName !== "string" ||
            typeof subdomain !== "string" ||
            !companyName.trim() ||
            !subdomain.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Company name and subdomain are required"
            });
        }

        companyName = companyName.trim();
        subdomain = subdomain.trim().toLowerCase();

        if (
            subdomain.length > 63 ||
            !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(subdomain)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid subdomain format"
            });
        }

        const existingTenant = await Tenant.findOne({ subdomain });

        if (existingTenant) {
            return res.status(409).json({
                success: false,
                message: "Subdomain already exists"
            });
        }

        // Atomically generate the next Tenant ID
        const counter = await TenantCounter.findOneAndUpdate(
            { _id: "tenantId" },
            { $inc: { seq: 1 } },
            {
                new: true,
                upsert: true,
                setDefaultsOnInsert: true
            }
        );

        const tenantId =
            "TENT-" + String(counter.seq).padStart(4, "0");

        const tenant = await Tenant.create({
            companyName,
            tenantId,
            subdomain
        });

        return res.status(201).json({
            success: true,
            message: "Tenant created successfully",
            tenant
        });

    } catch (error) {
        console.error("Create Tenant Error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Tenant ID or subdomain already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

// =====================================
// 2. Validate Existing Tenant
// =====================================

const validateTenant = async (req, res) => {
    try {
        const { subdomain } = req.body;

        if (
            typeof subdomain !== "string" ||
            !subdomain.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Company subdomain is required"
            });
        }

        const normalizedSubdomain =
            subdomain.trim().toLowerCase();

        const tenant = await Tenant.findOne({
            subdomain: normalizedSubdomain
        });

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Company not found"
            });
        }

        if (tenant.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Company account is inactive"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Company validated successfully",
            tenant: {
                companyName: tenant.companyName,
                tenantId: tenant.tenantId,
                subdomain: tenant.subdomain,
                theme: tenant.theme || "blue"
            }
        });

    } catch (error) {
        console.error("Tenant Validation Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

// =====================================
// 3. Get Company Theme
// =====================================

const getCompanyTheme = async (req, res) => {
    try {
        const subdomain = req.params.subdomain
            .trim()
            .toLowerCase();

        const tenant = await Tenant.findOne({ subdomain });

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Company not found"
            });
        }

        if (tenant.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Company account is inactive"
            });
        }

        return res.status(200).json({
            success: true,
            theme: tenant.theme || "blue",
            companyName: tenant.companyName,
            tenantId: tenant.tenantId,
            subdomain: tenant.subdomain
        });

    } catch (error) {
        console.error("Get Company Theme Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch company theme"
        });
    }
};

// =====================================
// 4. Update Company Theme (Admin Only)
// =====================================

const updateCompanyTheme = async (req, res) => {
    try {
        const { theme } = req.body;

        const allowedThemes = [
            "blue",
            "red",
            "purple",
            "green",
            "orange",
            "teal",
            "dark"
        ];

        if (!allowedThemes.includes(theme)) {
            return res.status(400).json({
                success: false,
                message: "Invalid theme selected"
            });
        }

        const tenant = await Tenant.findOneAndUpdate(
            { tenantId: req.tenantId },
            { theme },
            {
                new: true,
                runValidators: true
            }
        );

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Company not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Company theme updated successfully",
            theme: tenant.theme
        });

    } catch (error) {
        console.error("Update Company Theme Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update company theme"
        });
    }
};

// =====================================
// Export Functions
// =====================================

module.exports = {
    createTenant,
    validateTenant,
    getCompanyTheme,
    updateCompanyTheme
};
