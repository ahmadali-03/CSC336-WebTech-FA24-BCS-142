// Import Mongoose, the library that lets Node.js talk to MongoDB
const mongoose = require("mongoose");

// Connects to MongoDB Atlas using the MONGO_URI stored in .env
async function connectDB() {
  try {
    // Wait for the database connection to succeed
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // Log the exact error and stop the server if the DB connection fails
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
