import dotenv from "dotenv";

// Load environment variables FIRST
dotenv.config();

import app from "./app";
import connectDB from "./config/db";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import Registration from "./models/Registration";
import Event from "./models/Event";

const PORT = process.env.PORT || 5000;
let io: SocketIOServer;

const startServer = async () => {
  try {
    console.log("🚀 Starting server...");
    await connectDB();
    const server = http.createServer(app);
    io = new SocketIOServer(server, {
      cors: { origin: "*" }
    });
    app.set("io", io);
    server.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`🌐 API available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

export { io };
startServer();