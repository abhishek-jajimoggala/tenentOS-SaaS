
const Tenant = require("../models/tenantModel");
const TenantCounter = require("../models/tenantCounterModel");

// Create new tenant
const createTenant = async (req, res) => {
    try {
        const companyName = req.body.companyName;
        const subdomain = req.body.subdomain;

        if (!companyName || !subdomain) {
            return res.status(400).json({
                success: false,
                message: "Company name and subdomain are required"
            });
        }

        const existingTenant = await Tenant.findOne({
            subdomain: subdomain.toLowerCase()
        });

        if (existingTenant) {
            return res.status(409).json({
                success: false,
                message: "Subdomain already exists"
            });
        }

        let counter = await TenantCounter.findOne();

        if (counter) {
            counter.seq = counter.seq + 1;
        } else {
            counter = new TenantCounter({
                _id: "tenantId",
                seq: 3
            });
        }

        await counter.save();

        const tenantId = "TENT-" + String(counter.seq).padStart(4, "0");

        const tenant = new Tenant({
            companyName,
            tenantId,
            subdomain: subdomain.toLowerCase()
        });

        await tenant.save();

        res.status(201).json({
            success: true,
            message: "Tenant created successfully",
            tenant
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


// Validate existing tenant
const validateTenant = async (req, res) => {
    try {
        const { subdomain } = req.body;

        if (!subdomain || !subdomain.trim()) {
            return res.status(400).json({
                success: false,
                message: "Company URL is required"
            });
        }

        const tenant = await Tenant.findOne({
            subdomain: subdomain.trim().toLowerCase()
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
                subdomain: tenant.subdomain
            }
        });

    } catch (error) {
        console.log("Tenant Validation Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

module.exports = { createTenant, validateTenant };
