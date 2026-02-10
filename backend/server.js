console.log("CORS VERSION 2");

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./db");

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// CORS - MUST BE FIRST
const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://localhost:5174",
  "https://celadon-fenglisu-cf4178.netlify.app"
]);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  next();
});

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes - AFTER CORS AND BODY PARSERS
const authRoutes = require("./authRoutes");
const testRoutes = require("./testRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/test", testRoutes);

// Test route
app.get("/", (req, res) => {
  res.json({ 
    message: "Hospital Management Backend is running",
    status: "OK",
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "development" ? err.message : undefined
  });
});

// Port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});

