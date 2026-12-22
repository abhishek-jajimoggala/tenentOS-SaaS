
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("../config/db");
const SuperAdmin = require("../models/superAdminModel");

const createSuperAdmin = async () => {
    try {
        await connectDB();

        const existingAdmin = await SuperAdmin.findOne();

        if (existingAdmin) {
            console.log("Super Admin already exists");
            return;
        }

        const fullName = process.env.SUPER_ADMIN_NAME;
        const email = process.env.SUPER_ADMIN_EMAIL;
        const password = process.env.SUPER_ADMIN_PASSWORD;

        if (!fullName || !email || !password) {
            console.log("Please provide Super Admin details in .env");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await SuperAdmin.create({
            fullName,
            email,
            password: hashedPassword
        });

        console.log("Super Admin created successfully");

    } catch (error) {
        console.log("Super Admin creation failed:", error.message);

    } finally {
        await mongoose.disconnect();
    }
};

createSuperAdmin();
