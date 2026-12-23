
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing in .env");
        }

        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 15000,
            connectTimeoutMS: 15000
        });

        console.log(
            `MongoDB Connected Successfully: ${mongoose.connection.host}`
        );

    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);

        throw error;
    }
};

module.exports = connectDB;
