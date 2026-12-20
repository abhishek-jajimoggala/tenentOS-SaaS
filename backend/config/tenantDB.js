const mongoose = require("mongoose");

const tenantConnections = {};

const getTenantConnection = async (tenantId) => {
    try {
        if (!tenantId) {
            throw new Error("Tenant ID is required");
        }

        const databaseName = `tenant_${tenantId}`;

        // Check existing tenant connection
        if (tenantConnections[tenantId]) {
            return tenantConnections[tenantId];
        }

        // Connect to separate tenant database
        const connection = mongoose.connection.useDb(
            databaseName,
            { useCache: true }
        );

        tenantConnections[tenantId] = connection;

        console.log(`Connected to ${databaseName}`);

        return connection;

    } catch (error) {
        console.log("Tenant Database Error:", error.message);
        throw error;
    }
};

module.exports = getTenantConnection;