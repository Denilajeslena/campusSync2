import { Router } from "express";
import { auth } from "../middleware/auth";
import { requireRole } from "../middleware/role";
import {
  getEventRegistrations,
  approveRegistration,
  rejectRegistration,
  generateAttendanceQR,
  getAttendanceReport,
  getPendingRegistrations
} from "../controllers/clubAdmin.controller";

const router = Router();

// PHASE 1: Registration management
router.get("/pending-registrations", auth, requireRole("club_admin"), getPendingRegistrations);
router.get("/events/:eventId/registrations", auth, requireRole("club_admin"), getEventRegistrations);
router.patch("/registrations/:registrationId/approve", auth, requireRole("club_admin"), approveRegistration);
router.patch("/registrations/:registrationId/reject", auth, requireRole("club_admin"), rejectRegistration);

// PHASE 2: Attendance QR
router.post("/events/:eventId/attendance-qr", auth, requireRole("club_admin"), generateAttendanceQR);
router.get("/events/:eventId/attendance", auth, requireRole("club_admin"), getAttendanceReport);

export default router;