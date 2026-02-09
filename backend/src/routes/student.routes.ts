import { Router } from "express";
import { auth } from "../middleware/auth";
import {
  submitRegistration,
  scanAttendanceQR,
  getMyRegistrations,
  getRegistrationStatus,
  getStudentAnalytics // 👈 ADDED
} from "../controllers/student.controller";
import {
  getNotifications,
  markAsRead,
  getUnreadCount
} from "../controllers/notification.controller";

const router = Router();

// Test endpoint
router.get("/test", (req, res) => {
  res.json({ message: "Student routes working", timestamp: new Date() });
});

// Get all events for testing
router.get("/test-events", async (req, res) => {
  try {
    const Event = require('../models/Event').default;
    const events = await Event.find().limit(5);
    res.json({ message: "Available events", events });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Check registration status
router.get("/registration-status", getRegistrationStatus);

// Dashboard Analytics (Protected)
router.get("/analytics", auth, getStudentAnalytics); // 👈 ADDED


// PHASE 1: Registration submission (no auth required)
router.post("/events/:eventId/register", submitRegistration);
router.post("/registrations/:eventId", submitRegistration);

// PHASE 2: Attendance scanning (auth required)
router.post("/scan-attendance", auth, scanAttendanceQR);

// Get my registrations
router.get("/registrations", getMyRegistrations);

// Notifications
router.get("/notifications", getNotifications);
router.patch("/notifications/:notificationId/read", markAsRead);
router.get("/notifications/unread-count", getUnreadCount);

export default router;