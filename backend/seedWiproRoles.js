require("dotenv").config();

const mongoose = require("mongoose");
const getTenantConnection = require("./config/tenantDB");
const seedDefaultRoles = require("./utils/seedDefaultRoles");

const seedWiproRoles = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected");

        const tenantId = "TENT-0002";

        const tenantConnection = getTenantConnection(tenantId);

        await seedDefaultRoles(tenantConnection, tenantId);

        console.log("Wipro default roles seeded successfully");

    } catch (error) {
        console.error("Seeding Error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

seedWiproRoles();