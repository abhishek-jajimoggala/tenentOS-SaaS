
require("dotenv").config();

const connectDB = require("./config/db");
const app = require("./app");

const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {
    try {
        // Connect to MongoDB first
        await connectDB();

        // Start Express server
        const server = app.listen(PORT, () => {
            console.log(`TenantOS Backend running on port ${PORT}`);
        });

        // Handle server errors
        server.on("error", (error) => {
            console.error("Server Error:", error.message);
            process.exit(1);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
