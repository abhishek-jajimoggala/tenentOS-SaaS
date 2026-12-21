const Tenant = require("../models/tenantModel");
const getTenantModels = require("../config/getTenantModels");

const tenantResolver = async (req, res, next) => {
    try {
        const hostname = req.hostname;
        const rootDomain = process.env.ROOT_DOMAIN || "localhost";

        let subdomain;

        if (hostname.endsWith(`.${rootDomain}`)) {
            subdomain = hostname.slice(
                0,
                -(rootDomain.length + 1)
            );
        } else {
            return res.status(400).json({
                success: false,
                message: "Invalid tenant domain"
            });
        }

        if (!subdomain || subdomain.includes(".")) {
            return res.status(400).json({
                success: false,
                message: "Invalid tenant subdomain"
            });
        }

        const tenant = await Tenant.findOne({
            subdomain,
            status: "active"
        });

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Tenant not found"
            });
        }

        req.tenant = tenant;

        req.tenantModels = getTenantModels(tenant.tenantId);

        next();

    } catch (error) {
        console.error("Tenant Resolver Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Tenant resolution failed"
        });
    }
};

module.exports = tenantResolver;