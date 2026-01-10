import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes";
import studentRoutes from "./routes/student.routes";
import clubAdminRoutes from "./routes/clubAdmin.routes";
import adminRoutes from "./routes/admin.routes";

const app = express();

app.use(cors());
app.use(express.json());

// health check
app.get("/ping", (req, res) => {
  res.json({ message: "Server running" });
});

// ROUTES (IMPORTANT)
app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/club-admin", clubAdminRoutes);
app.use("/api/admin", adminRoutes);

// 404 fallback
app.use("*", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

export default app;
