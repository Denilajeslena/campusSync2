import express from "express";
import cors from "cors";
import path from "path";
import Event from "./models/Event";
import Registration from "./models/Registration";
import QRSession from "./models/QRSession";
import Attendance from "./models/Attendance";
import "./models/Club";

const app = express();

app.use(cors());
app.use(express.json());

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// health check
app.get("/ping", (req, res) => {
  res.json({ message: "Server running" });
});

// API health check for frontend
app.get("/api/ping", (req, res) => {
  res.json({ message: "API is alive" });
});

// ROUTES
import authRoutes from "./routes/auth.routes";
import studentRoutes from "./routes/student.routes";
import clubAdminRoutes, { adminApprovalRouter } from "./routes/clubAdmin.routes";
import adminRoutes from "./routes/admin.routes";
import eventRoutes from "./routes/event.routes";
import clubRoutes from "./routes/club.routes";
import eventApprovalRoutes from "./routes/eventApproval.routes";

app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/club-admin", clubAdminRoutes);
app.use("/api/admin", clubAdminRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin", adminApprovalRouter);
app.use("/api/events", eventRoutes);
app.use("/api/clubs", clubRoutes);
app.use("/api/events/approval", eventApprovalRoutes);

// 404 fallback
app.use("*", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

export default app;