

const Tenant = require("../models/tenantModel");
const TenantCounter = require("../models/tenantCounterModel");

const createTenant = async (req, res) => {
    try {
        const companyName = req.body.companyName;
        const subdomain = req.body.subdomain;

        // Check required fields
        if (!companyName || !subdomain) {
            return res.status(400).json({
                success: false,
                message: "Company name and subdomain are required"
            });
        }

        // Check whether subdomain already exists
        const existingTenant = await Tenant.findOne({
            subdomain: subdomain.toLowerCase()
        });

        if (existingTenant) {
            return res.status(409).json({
                success: false,
                message: "Subdomain already exists"
            });
        }

        // Get counter from database
        let counter = await TenantCounter.findOne();

        if (counter) {
            counter.seq = counter.seq + 1;
        } else {
            counter = new TenantCounter({
                _id: "tenantId",
                seq: 1
            });
        }

        await counter.save();

        // Generate Tenant ID
        const tenantId = "TENT-" + String(counter.seq).padStart(4, "0");

        // Create new tenant
        const tenant = new Tenant({
            companyName: companyName,
            tenantId: tenantId,
            subdomain: subdomain.toLowerCase()
        });

        await tenant.save();

        res.status(201).json({
            success: true,
            message: "Tenant created successfully",
            tenant: tenant
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

module.exports = { createTenant };
