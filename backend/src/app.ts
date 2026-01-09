import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes";
import studentRoutes from "./routes/student.routes";
import clubAdminRoutes from "./routes/clubAdmin.routes";
import adminRoutes from "./routes/admin.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/club-admin", clubAdminRoutes);
app.use("/api/admin", adminRoutes);
app.get("/ping", (_req, res) => {
  res.send("pong");
});

export default app;
