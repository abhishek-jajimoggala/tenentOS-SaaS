
const Tenant = require("../models/tenantModel");

const tenantMiddleware = async (req, res, next) => {
    try {
        // Get company subdomain from frontend request header
        let subdomain = req.headers["x-tenant-subdomain"];

        // Fallback: identify tenant using request hostname
        if (!subdomain) {
            const hostname = req.hostname.toLowerCase();

            if (hostname.endsWith(".tenant.com")) {
                subdomain = hostname.replace(".tenant.com", "");
            } 
            else if (hostname.endsWith(".localhost")) {
                subdomain = hostname.replace(".localhost", "");
            }
        }

        // Validate subdomain
        if (!subdomain || !/^[a-z0-9-]+$/i.test(subdomain)) {
            return res.status(400).json({
                success: false,
                message: "Invalid tenant subdomain"
            });
        }

        // Normalize subdomain
        subdomain = subdomain.trim().toLowerCase();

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

        console.log("Company:", tenant.companyName);
        console.log("Tenant ID:", tenant.tenantId);
        console.log("Subdomain:", tenant.subdomain);

        next();

    } catch (error) {
        console.log("Tenant Middleware Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Tenant validation failed"
        });
    }
};

module.exports = tenantMiddleware;
