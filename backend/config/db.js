
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");

    } catch (error) {
        console.log("MongoDB Connection Failed:", error.message);

        // Stop server if database connection fails
        throw error;
    }
};

module.exports = connectDB;
