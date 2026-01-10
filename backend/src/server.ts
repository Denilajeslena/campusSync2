import dotenv from "dotenv";

// Load environment variables FIRST
dotenv.config();

import app from "./app";
import connectDB from "./config/db";

const PORT = process.env.PORT || 7777;

const startServer = async () => {
  try {
    console.log("🚀 Starting server...");
    
    // Connect to MongoDB BEFORE starting server
    await connectDB();
    
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`🌐 API available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();