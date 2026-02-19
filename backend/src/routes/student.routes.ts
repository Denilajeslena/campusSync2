import { Router } from "express";
import { auth } from "../middleware/auth";
import {
  submitRegistration,
  scanAttendanceQR,
  getMyRegistrations,
  getRegistrationStatus,
  getStudentAnalytics
} from "../controllers/student.controller";
import {
  getNotifications,
  markAsRead,
  getUnreadCount
} from "../controllers/notification.controller";
import Student from '../models/Student';
import Club from '../models/Club';
import ClubRegistration from '../models/ClubRegistration';
import { requireRole } from "../middleware/role";
import { getStudentClubEvents } from "../controllers/student.controller";
const router = Router();

// Get all clubs with capacity info
router.get('/clubs', async (req, res) => {
  try {
    const clubs = await Club.find({}, 'name slug category description maxStudents currentStudents capacityApproved');
    res.json(clubs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch clubs' });
  }
});

// Check if student profile exists
router.get('/profile/:studentId', async (req, res) => {
  try {
    const student = await Student.findOne({ studentId: req.params.studentId });
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch student' });
  }
});

// Student registration
router.post('/register', async (req, res) => {
  try {
    const { studentId, name, department, year, email, phone, clubs } = req.body;
    let student = await Student.findOne({ studentId });
    if (!student) {
      student = await Student.create({ studentId, name, department, year, email, phone, clubs: [] });
    }
    const registrations = [];
    for (const clubId of clubs) {
      const club = await Club.findById(clubId);
      if (!club) {
        registrations.push({ clubId, status: 'Rejected', reason: 'Club not found' });
        continue;
      }
      if (!club.capacityApproved) {
        registrations.push({ clubId, status: 'Rejected', reason: 'Capacity not approved' });
        continue;
      }
      if (club.currentStudents >= club.maxStudents) {
        registrations.push({ clubId, status: 'Rejected', reason: 'Registration Full' });
        continue;
      }
      // Prevent duplicate registration
      const existingReg = await ClubRegistration.findOne({ studentId: student._id, clubId });
      if (existingReg) {
        registrations.push({ clubId, status: existingReg.status, reason: 'Already registered' });
        continue;
      }
      const reg = await ClubRegistration.create({ studentId: student._id, clubId, status: 'Pending' });
      registrations.push({ clubId, status: 'Pending' });
      // TODO: Emit Socket.IO notification to Club Admin and Super Admin
    }
    res.json({ student, registrations });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed' });
  }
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
router.get("/analytics", auth, getStudentAnalytics);

// 👇 ADD THIS
router.get(
  "/events",
  auth,
  requireRole("user"),
  getStudentClubEvents
);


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