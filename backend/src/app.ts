import express from "express";
import cors from "cors";
import Event from "./models/Event";
import Registration from "./models/Registration";
import { generateAttendanceQR } from "./controllers/clubAdmin.controller";
import { scanAttendanceQR } from "./controllers/student.controller";

const app = express();

app.use(cors());
app.use(express.json());

// health check
app.get("/ping", (req, res) => {
  res.json({ message: "Server running" });
});

// ROUTES (IMPORTANT)
import authRoutes from "./routes/auth.routes";
import studentRoutes from "./routes/student.routes";
import clubAdminRoutes from "./routes/clubAdmin.routes";
import adminRoutes from "./routes/admin.routes";
import eventRoutes from "./routes/event.routes";

app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/club-admin", clubAdminRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/events", eventRoutes);

// QR CODE ROUTES
app.post("/club-admin/events/:eventId/attendance-qr", generateAttendanceQR);
app.post("/student/scan-attendance", scanAttendanceQR);

// 404 fallback
app.use("*", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

export default app;