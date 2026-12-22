
const Tenant = require("../models/tenantModel");

// =====================================
// 1. Create New Tenant
// =====================================
const createTenant = async (req, res) => {
    try {
        const { companyName, subdomain } = req.body;

        if (!companyName || !subdomain) {
            return res.status(400).json({
                success: false,
                message: "Company name and subdomain are required"
            });
        }

        const normalizedSubdomain = subdomain
            .trim()
            .toLowerCase();

        const subdomainRegex = /^[a-z0-9-]+$/;

        if (!subdomainRegex.test(normalizedSubdomain)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subdomain format"
            });
        }

        const existingTenant = await Tenant.findOne({
            subdomain: normalizedSubdomain
        });

        if (existingTenant) {
            return res.status(409).json({
                success: false,
                message: "Subdomain already exists"
            });
        }

        const TenantCounter = require("../models/tenantCounterModel");

        const counter = await TenantCounter.findOneAndUpdate(
            { name: "tenantId" },
            { $inc: { value: 1 } },
            {
                new: true,
                upsert: true
            }
        );

        const tenantId = `TENT-${String(counter.value).padStart(4, "0")}`;

        const tenant = await Tenant.create({
            companyName: companyName.trim(),
            tenantId,
            subdomain: normalizedSubdomain,
            dbName: `tenant_${normalizedSubdomain}`,
            theme: "blue",
            branding: {
                primaryColor: "#2563eb",
                logoUrl: ""
            }
        });

        return res.status(201).json({
            success: true,
            message: "Tenant created successfully",
            tenant
        });

    } catch (error) {
        console.error("Create Tenant Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to create tenant"
        });
    }
};

// =====================================
// 2. Validate Tenant
// =====================================
const validateTenant = async (req, res) => {
    try {
        const subdomain = (
            req.body.subdomain ||
            req.params.subdomain ||
            req.headers["x-tenant-subdomain"] ||
            ""
        ).trim().toLowerCase();

        if (!subdomain) {
            return res.status(400).json({
                success: false,
                message: "Subdomain is required"
            });
        }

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
            message: "Tenant validated successfully",
            tenant: {
                companyName: tenant.companyName,
                tenantId: tenant.tenantId,
                subdomain: tenant.subdomain,
                theme: tenant.theme || "blue",
                branding: {
                    primaryColor:
                        tenant.branding?.primaryColor || "#2563eb",
                    logoUrl:
                        tenant.branding?.logoUrl || ""
                }
            }
        });

    } catch (error) {
        console.error("Validate Tenant Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to validate tenant",
            error: error.message
        });
    }
};

// =====================================
// 3. Get Company Theme & Branding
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
            subdomain: tenant.subdomain,

            branding: {
                primaryColor:
                    tenant.branding?.primaryColor || "#2563eb",

                logoUrl:
                    tenant.branding?.logoUrl || ""
            }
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
// 4. Update Company Theme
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

        if (!theme || !allowedThemes.includes(theme)) {
            return res.status(400).json({
                success: false,
                message: "Invalid theme selected"
            });
        }

        const tenant = await Tenant.findOneAndUpdate(
            { tenantId: req.tenantId },
            { theme },
            { new: true }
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
            theme: tenant.theme,
            companyName: tenant.companyName,
            tenantId: tenant.tenantId,
            subdomain: tenant.subdomain,
            branding: {
                primaryColor:
                    tenant.branding?.primaryColor || "#2563eb",
                logoUrl:
                    tenant.branding?.logoUrl || ""
            }
        });

    } catch (error) {
        console.error("Update Company Theme Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update company theme"
        });
    }
};

const uploadCompanyLogo = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a company logo"
            });
        }

        const logoUrl = `/uploads/${req.file.filename}`;

        const tenant = await Tenant.findOneAndUpdate(
            { tenantId: req.tenantId },
            {
                $set: {
                    "branding.logoUrl": logoUrl
                }
            },
            { new: true }
        );

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Company not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Company logo uploaded successfully",
            logoUrl: tenant.branding.logoUrl,
            companyName: tenant.companyName
        });

    } catch (error) {
        console.error("Upload Company Logo Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to upload company logo"
        });
    }
};


// =====================================
// EXPORT CONTROLLERS
// =====================================
module.exports = {
    createTenant,
    validateTenant,
    getCompanyTheme,
    updateCompanyTheme,
    uploadCompanyLogo
};
