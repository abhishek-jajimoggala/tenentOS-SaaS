
const Tenant = require("../models/tenantModel");
const TenantCounter = require("../models/tenantCounterModel");
const getTenantConnection = require("../config/tenantDB");
const seedDefaultRoles = require("../utils/seedDefaultRoles");

// =====================================
// 1. Create New Tenant
// =====================================

const createTenant = async (req, res) => {
    try {
        const { companyName, subdomain } = req.body || {};

        // Validate required fields
        if (
            !companyName ||
            typeof companyName !== "string" ||
            !subdomain ||
            typeof subdomain !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Company name and subdomain are required"
            });
        }

        const normalizedCompanyName = companyName.trim();
        const normalizedSubdomain = subdomain.trim().toLowerCase();

        if (!normalizedCompanyName || !normalizedSubdomain) {
            return res.status(400).json({
                success: false,
                message: "Company name and subdomain are required"
            });
        }

        // Validate subdomain format and length
        const subdomainRegex =
            /^(?=.{1,63}$)[a-z0-9]+(?:-[a-z0-9]+)*$/;

        if (!subdomainRegex.test(normalizedSubdomain)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subdomain format"
            });
        }

        // Check existing subdomain
        const existingTenant = await Tenant.findOne({
            subdomain: normalizedSubdomain
        });

        if (existingTenant) {
            return res.status(409).json({
                success: false,
                message: "Subdomain already exists"
            });
        }

        // Generate unique Tenant ID
        const counter = await TenantCounter.findByIdAndUpdate(
            "tenantId",
            {
                $inc: { seq: 1 }
            },
            {
                new: true,
                upsert: true,
                setDefaultsOnInsert: true
            }
        );

        const tenantId = `TENT-${String(counter.seq).padStart(4, "0")}`;

        // Create tenant
        const tenant = await Tenant.create({
            companyName: normalizedCompanyName,
            tenantId,
            subdomain: normalizedSubdomain,
            dbName: `tenant_${normalizedSubdomain}`,
            theme: "blue",
            branding: {
                primaryColor: "#2563eb",
                logoUrl: ""
            }
        });

        // Create default roles in tenant database
        const tenantConnection = getTenantConnection(tenant.tenantId);

        await seedDefaultRoles(
            tenantConnection,
            tenant.tenantId
        );

        return res.status(201).json({
            success: true,
            message: "Tenant created successfully",
            tenant
        });

    } catch (error) {
        console.error("Create Tenant Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Tenant ID or subdomain already exists"
            });
        }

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
            req.body?.subdomain ||
            req.params?.subdomain ||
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
            message: "Unable to validate tenant"
        });
    }
};

// =====================================
// 3. Get Company Theme & Branding
// =====================================

const getCompanyTheme = async (req, res) => {
    try {
        const subdomain = req.params.subdomain
            ?.trim()
            .toLowerCase();

        if (!subdomain) {
            return res.status(400).json({
                success: false,
                message: "Company subdomain is required"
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

        const logoUrl = tenant.branding?.logoUrl || "";

        return res.status(200).json({
            success: true,
            theme: tenant.theme || "blue",
            companyName: tenant.companyName,
            tenantId: tenant.tenantId,
            subdomain: tenant.subdomain,
            logoUrl,
            branding: {
                primaryColor:
                    tenant.branding?.primaryColor || "#2563eb",
                logoUrl
            }
        });

    } catch (error) {
        console.error("Get Company Theme Error:", error);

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
        const { theme } = req.body || {};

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
        console.error("Update Company Theme Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update company theme"
        });
    }
};

// =====================================
// 5. Upload Company Logo
// =====================================

const uploadCompanyLogo = async (req, res) => {
    try {
        if (!req.tenantId) {
            return res.status(400).json({
                success: false,
                message: "Invalid company"
            });
        }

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
            message: "Company logo uploaded successfully",
            logoUrl: tenant.branding?.logoUrl || "",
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
