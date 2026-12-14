
const Tenant = require("../models/tenantModel");

const tenantMiddleware = async (req, res, next) => {
    try {
        const hostname = req.hostname;
        const parts = hostname.split(".");

        if (
            parts.length !== 2 ||
            parts[1] !== "localhost" ||
            !parts[0]
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid tenant hostname"
            });
        }

        const subdomain = parts[0].toLowerCase();

        console.log("Request Hostname:", hostname);
        console.log("Subdomain:", subdomain);

        // Find tenant in Master Database
        const tenant = await Tenant.findOne({ subdomain });

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Tenant not found"
            });
        }

        if (tenant.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Tenant account is inactive"
            });
        }

        // Attach tenant details to request
        req.tenant = tenant;
        req.tenantId = tenant.tenantId;

        console.log("Tenant ID:", tenant.tenantId);
        console.log("Company:", tenant.companyName);

        next();

    } catch (error) {
        console.error("Tenant Middleware Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Tenant validation failed"
        });
    }
};

module.exports = tenantMiddleware;
