
const Tenant = require("../models/tenantModel");
const TenantCounter = require("../models/tenantCounterModel");

const createTenant = async (req, res) => {
    try {
        const { companyName, subdomain } = req.body;

        // Validate required fields
        if (!companyName || !subdomain) {
            return res.status(400).json({
                success: false,
                message: "Company name and subdomain are required"
            });
        }

        // Check duplicate subdomain
        const existingTenant = await Tenant.findOne({
            subdomain: subdomain.toLowerCase()
        });

        if (existingTenant) {
            return res.status(409).json({
                success: false,
                message: "Subdomain already exists"
            });
        }

        // Generate automatic Tenant ID
        const counter = await TenantCounter.findOneAndUpdate(
            { _id: "tenantId" },
            { $inc: { seq: 1 } },
            {
                new: true,
                upsert: true,
                setDefaultsOnInsert: true
            }
        );

        const tenantId = `TENT-${String(counter.seq).padStart(4, "0")}`;

        // Create tenant
        const tenant = await Tenant.create({
            companyName,
            tenantId,
            subdomain: subdomain.toLowerCase()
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
            message: error.message
        });
    }
};

module.exports = { createTenant };
