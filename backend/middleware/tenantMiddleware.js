
const Tenant = require("../models/tenantModel");
const getTenantConnection = require("../config/tenantDB");
const tenantMiddleware = async (req, res, next) => {
    try {
        // Get hostname from request
        const hostname = req.hostname;

        // Split hostname using dot
        const parts = hostname.split(".");

        // Check valid localhost subdomain
        if (parts.length !== 2 || parts[1] !== "localhost" || !parts[0]) {
            return res.status(400).json({
                success: false,
                message: "Invalid tenant hostname"
            });
        }

        // Get company subdomain
        const subdomain = parts[0].toLowerCase();

        // Find company in Master Database
        const tenant = await Tenant.findOne({ subdomain: subdomain });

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

        // Store company details in request
        req.tenant = tenant;
        req.tenantId = tenant.tenantId;

        
                // Connect to company's separate database
        const tenantConnection = await getTenantConnection(tenant.tenantId);
        req.tenantConnection = tenantConnection;
        console.log("Company:", tenant.companyName);
        console.log("Tenant ID:", tenant.tenantId);

        // Allow next middleware or route to execute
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
