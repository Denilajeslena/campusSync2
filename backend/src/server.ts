import dotenv from "dotenv";
import clubRoutes from "./routes/club.routes";

// Load environment variables FIRST
dotenv.config();

import app from "./app";
import connectDB from "./config/db";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import Registration from "./models/Registration";
import Event from "./models/Event";

const PORT = process.env.PORT || 5000;
let io: SocketIOServer | undefined;
let ioReadyResolve: (() => void) | null = null;
const ioReady = new Promise<void>((resolve) => {
  ioReadyResolve = resolve;
});

function getIo(): SocketIOServer {
  if (!io) {
    throw new Error("Socket.IO server not initialized yet.");
  }
  return io;
}

const startServer = async () => {
  try {
    console.log("🚀 Starting server...");
    await connectDB();
    const server = http.createServer(app);
    io = new SocketIOServer(server, {
      cors: { origin: "*" }
    });
    app.set("io", io);
    if (ioReadyResolve) ioReadyResolve();
    app.use("/api/clubs", clubRoutes);
    server.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`🌐 API available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

export { getIo, ioReady, startServer };
startServer();