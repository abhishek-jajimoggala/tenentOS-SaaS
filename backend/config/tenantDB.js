
const mongoose = require("mongoose");

// Get database connection for each company
const getTenantConnection = (tenantId) => {
    if (!tenantId) {
        throw new Error("Tenant ID is required");
    }

    // Create a separate database name for each company
    const databaseName = `tenant_${tenantId}`;

    // Reuse existing connection if already created
    const tenantConnection = mongoose.connection.useDb(
        databaseName,
        { useCache: true }
    );

    return tenantConnection;
};

module.exports = getTenantConnection;
