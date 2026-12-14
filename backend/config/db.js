
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 15000,
            connectTimeoutMS: 15000
        });

        console.log(`MongoDB Connected: ${conn.connection.host}`);

    }  catch (error) {
    console.error("MongoDB Connection Failed:", error.message);

    if (error.reason) {
        console.log("Server Selection Details:");
        console.log(error.reason);
    }

    throw error;
}
};

module.exports = connectDB;
