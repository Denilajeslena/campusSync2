import { Router } from "express";
import Event from "../models/Event";
import QRSession from "../models/QRSession";
import Attendance from "../models/Attendance";
import { auth } from "../middleware/auth";
import { requireAuth } from "../middleware/auth";

import { registerForEvent } from "../controllers/eventApproval.controller";


const router = Router();

// Get event details (public)
router.get("/:eventId", async (req, res) => {
  try {
    console.log('🔍 Looking for event with ID:', req.params.eventId);
    
    // Check if eventId is a valid MongoDB ObjectId
    if (!req.params.eventId.match(/^[0-9a-fA-F]{24}$/)) {
      console.log('❌ Invalid ObjectId format:', req.params.eventId);
      return res.status(400).json({ message: "Invalid event ID format" });
    }
    
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      console.log('❌ Event not found:', req.params.eventId);
      return res.status(404).json({ message: "Event not found" });
    }
    
    console.log('✅ Event found:', event.title);
    res.json(event);
  } catch (error: any) {
    console.error('❌ Event fetch error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get all approved/published events (public)
router.get("/", async (req, res) => {
  try {
    // Fetch only events with status 'approved' or 'published'
    const events = await Event.find({
      status: { $in: ["approved", "published"] }
    })
      .sort({ date: 1, createdAt: -1 });
    res.json(events);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Generate QR code for attendance (Club Admin only)
router.post("/:eventId/qr/generate", requireAuth, async (req: any, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user?.id;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if user is club admin for this event
    if (event.clubId.toString() !== req.user?.clubId?.toString()) {
      return res.status(403).json({ message: "Not authorized for this event" });
    }

    // Check if event is approved
    if (event.status !== 'approved') {
      return res.status(400).json({ message: "Event must be approved to generate QR" });
    }

    // Check if there's already an active QR session
    const existingSession = await QRSession.findOne({
      eventId,
      isActive: true,
      expiresAt: { $gt: new Date() }
    });

 if (existingSession) {
  await QRSession.updateMany(
    { eventId, isActive: true },
    { isActive: false }
  );
}

    // Create new QR session (45 minutes)
    const expiresAt = new Date(Date.now() + 45 * 60 * 1000);
    const sessionToken = Math.random().toString(36).substring(2, 15);

    const qrSession = new QRSession({
      eventId,
      sessionToken,
      createdBy: userId,
      expiresAt,
      isActive: true
    });

    await qrSession.save();

    res.json({
      sessionToken,
      expiresAt,
      qrData: `${process.env.FRONTEND_URL}/attendance/scan/${eventId}?token=${sessionToken}`
    });

  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});
router.post(
  "/:eventId/register",
  requireAuth,
  registerForEvent
);


// End QR session (Club Admin only)
router.post("/:eventId/qr/end", requireAuth, async (req: any, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if user is club admin for this event
    if (event.clubId.toString() !== req.user?.clubId?.toString()) {
      return res.status(403).json({ message: "Not authorized for this event" });
    }

    // Deactivate all active sessions for this event
    await QRSession.updateMany(
      { eventId, isActive: true },
      { isActive: false }
    );

    res.json({ message: "QR session ended" });

  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Mark attendance via QR scan (Students only)
router.post("/:eventId/attendance/scan", requireAuth, async (req: any, res) => {
  try {
    const { eventId } = req.params;
    const { sessionToken } = req.body;
    const studentId = req.user!.id;
console.log("Scan role:", req.user?.role);

    // Role check
    if (req.user?.role !== 'user') {
      return res.status(403).json({ message: "Only students can mark attendance" });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // 🔐 NEW: Check if student registered
    const isRegistered = event.registrations?.some(
      (id: any) => id.toString() === studentId
    );

    if (!isRegistered) {
      return res.status(403).json({
        message: "You are not registered for this event"
      });
    }

    // Verify QR session
    const qrSession = await QRSession.findOne({
      eventId,
      sessionToken,
      isActive: true,
      expiresAt: { $gt: new Date() }
    });

    if (!qrSession) {
      return res.status(400).json({ message: "Invalid or expired QR code" });
    }

    // Check if already marked
    const existingAttendance = await Attendance.findOne({
      eventId,
      studentId
    });

    if (existingAttendance) {
      return res.status(400).json({ message: "Attendance already marked" });
    }

    const attendance = new Attendance({
      eventId,
      studentId,
      scanTime: new Date(),
      sessionId: qrSession._id
    });

    await attendance.save();

    res.json({
      message: "Attendance marked successfully",
      scanTime: attendance.scanTime
    });

  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});


// Get attendance list for event (Club Admin only)
router.get("/:eventId/attendance", requireAuth, async (req: any, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if user is club admin for this event or super admin
    if (req.user?.role !== 'super_admin' && 
        event.clubId.toString() !== req.user?.clubId?.toString()) {
      return res.status(403).json({ message: "Not authorized for this event" });
    }

    const attendance = await Attendance.find({ eventId })
      .populate('studentId', 'name email')
      .sort({ scanTime: -1 });

    const totalRegistrations = event.registrations?.length || 0;
    const totalPresent = attendance.length;
    const attendanceRate = totalRegistrations > 0 ? 
      Math.round((totalPresent / totalRegistrations) * 100) : 0;

    res.json({
      event: {
        title: event.title,
        date: event.date,
        venue: event.venue
      },
      stats: {
        totalRegistrations,
        totalPresent,
        attendanceRate
      },
      attendees: attendance
    });

  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;