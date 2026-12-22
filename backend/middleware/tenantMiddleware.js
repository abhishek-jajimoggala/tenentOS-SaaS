
const Tenant = require("../models/tenantModel");
const getTenantModels = require("../config/getTenantModels");

// =====================================
// TENANT RESOLUTION MIDDLEWARE
// =====================================

const tenantMiddleware = async (req, res, next) => {
    try {
        // =====================================
        // 1. Get Tenant Subdomain from Header
        // =====================================

        let subdomain = req.headers["x-tenant-subdomain"];

        // =====================================
        // 2. Fallback: Identify Tenant by Hostname
        // =====================================

        if (!subdomain) {
            const hostname = req.hostname.toLowerCase();

            if (hostname.endsWith(".tenant.com")) {
                subdomain = hostname.slice(
                    0,
                    -".tenant.com".length
                );
            } else if (hostname.endsWith(".localhost")) {
                subdomain = hostname.slice(
                    0,
                    -".localhost".length
                );
            }
        }

        // =====================================
        // 3. Ensure Subdomain Exists
        // =====================================

        if (typeof subdomain !== "string" || !subdomain.trim()) {
            return res.status(400).json({
                success: false,
                message: "Tenant subdomain is required"
            });
        }

        // =====================================
        // 4. Normalize Subdomain
        // =====================================

        subdomain = subdomain.trim().toLowerCase();

        // =====================================
        // 5. Validate Subdomain Format
        // =====================================

        const subdomainRegex =
            /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

        if (
            !subdomainRegex.test(subdomain) ||
            subdomain.length > 63
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid tenant subdomain"
            });
        }

        // =====================================
        // 6. Find Tenant in Master Database
        // =====================================

        const tenant = await Tenant.findOne({
            subdomain: subdomain
        });

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Tenant not found"
            });
        }

        // =====================================
        // 7. Check Tenant Status
        // =====================================

        if (tenant.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Tenant account is inactive"
            });
        }

        // =====================================
        // 8. Attach Tenant Context to Request
        // =====================================

        req.tenant = tenant;
        req.tenantId = tenant.tenantId;
        req.subdomain = tenant.subdomain;

        // =====================================
        // 9. Get Tenant-Specific Database Models
        // =====================================

        req.tenantModels = getTenantModels(tenant.tenantId);

        // =====================================
        // 10. Continue to Next Middleware / Route
        // =====================================

        return next();

    } catch (error) {
        console.error(
            "Tenant Middleware Error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Tenant validation failed"
        });
    }
};

// =====================================
// EXPORT MIDDLEWARE
// =====================================

module.exports = tenantMiddleware;
