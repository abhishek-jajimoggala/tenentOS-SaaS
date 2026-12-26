
const mongoose = require("mongoose");

// =====================================
// GET TENANT DATABASE CONNECTION
// =====================================

const getTenantConnection = (tenantId) => {
    // 1. Validate Tenant ID
    if (
        !tenantId ||
        typeof tenantId !== "string" ||
        !tenantId.trim()
    ) {
        throw new Error("Valid Tenant ID is required");
    }

    // 2. Normalize Tenant ID
    const normalizedTenantId = tenantId.trim();

    // 3. Generate Tenant Database Name
    const databaseName = `tenant_${normalizedTenantId}`;

    // 4. Check Main MongoDB Connection
    if (mongoose.connection.readyState !== 1) {
        throw new Error("Main MongoDB connection is not established");
    }

    // 5. Reuse Existing Tenant Connection
    const tenantConnection = mongoose.connection.useDb(
        databaseName,
        {
            useCache: true
        }
    );

    // 6. Return Tenant Connection
    return tenantConnection;
};

module.exports = getTenantConnection;
