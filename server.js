
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

// Database Connection
connectDB();

// Main Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Library Management System API is running"
    });
});

// Health Check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is healthy"
    });
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log("\n==================================");
    console.log(" LIBRARY MANAGEMENT SYSTEM API");
    console.log("==================================");

    console.log(`\nServer URL: http://localhost:${PORT}`);
    console.log(`Health URL: http://localhost:${PORT}/api/health`);

    console.log("\nServer started successfully!");
    console.log("==================================\n");
});
