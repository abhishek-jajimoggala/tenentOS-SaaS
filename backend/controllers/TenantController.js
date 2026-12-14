const Tenant = require("../models/tenantModel");

const createTenant = async (req, res) => {
    try {
        const { companyName, tenantId, subdomain } = req.body;

        if (!companyName || !tenantId || !subdomain) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const existingTenant = await Tenant.findOne({
            $or: [
                { tenantId },
                { subdomain }
            ]
        });

        if (existingTenant) {
            return res.status(409).json({
                success: false,
                message: "Tenant ID or subdomain already exists"
            });
        }

        const tenant = await Tenant.create({
            companyName,
            tenantId,
            subdomain
        });

        res.status(201).json({
            success: true,
            message: "Tenant created successfully",
            tenant
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { createTenant };