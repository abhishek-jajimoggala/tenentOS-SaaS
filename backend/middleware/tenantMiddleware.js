
const Tenant = require("../models/tenantModel");
const getTenantModels = require("../config/getTenantModels");

const tenantMiddleware = async (req, res, next) => {
    try {
        // Get tenant subdomain from request header
        let subdomain = req.headers["x-tenant-subdomain"];

        // Fallback: identify tenant using request hostname
        if (!subdomain) {
            const hostname = req.hostname.toLowerCase();

            if (hostname.endsWith(".tenant.com")) {
                subdomain = hostname.slice(0, -".tenant.com".length);
            } else if (hostname.endsWith(".localhost")) {
                subdomain = hostname.slice(0, -".localhost".length);
            }
        }

        // Ensure subdomain is a string
        if (typeof subdomain !== "string") {
            return res.status(400).json({
                success: false,
                message: "Tenant subdomain is required"
            });
        }

        // Normalize subdomain
        subdomain = subdomain.trim().toLowerCase();

        // Validate subdomain format
        if (
    !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(subdomain) ||
    subdomain.length > 63
) {
    return res.status(400).json({
        success: false,
        message: "Invalid tenant subdomain"
    });
}

        // Find company in Master Database
        const tenant = await Tenant.findOne({
            subdomain: subdomain
        });

        // Check whether company exists
        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Tenant not found"
            });
        }

        // Check company status
        if (tenant.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Tenant account is inactive"
            });
        }

        // Store tenant details in request
        req.tenant = tenant;
        req.tenantId = tenant.tenantId;

        // Get company-specific database models
        req.tenantModels = getTenantModels(tenant.tenantId);

        return next();

    } catch (error) {
        console.error("Tenant Middleware Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Tenant validation failed"
        });
    }
};

module.exports = tenantMiddleware;
