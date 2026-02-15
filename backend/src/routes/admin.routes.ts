import { Router } from "express";
import { auth } from "../middleware/auth";
import { requireRole } from "../middleware/role";
import { updateEventStatus, getPendingEvents } from "../controllers/admin.controller";
import Event from "../models/Event";
import Attendance from "../models/Attendance";

const router = Router();

// Get pending events for approval
router.get(
  "/events/pending",
  auth,
  requireRole("super_admin"),
  getPendingEvents
);

// Enhanced event approval with notification
router.patch(
  "/events/:eventId/status",
  auth,
  requireRole("super_admin"),
  async (req: any, res) => {
    try {
      const { eventId } = req.params;
      const { status, rejectionReason } = req.body;

      if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const event = await Event.findById(eventId).populate('club', 'name slug');
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }

      event.status = status;
      if (status === 'rejected' && rejectionReason) {
        event.rejectionReason = rejectionReason;
      }
      event.reviewedBy = req.user?._id;
      event.reviewedAt = new Date();

      await event.save();

      // Emit socket event
      await ioReady;
      try {
        const eventName = status === 'approved' ? 'event:approved' : 'event:rejected';
        getIo().emit(eventName, {
          eventId: event._id,
          title: event.title,
          clubSlug: (event.club as any)?.slug || 'unknown',
          status,
          rejectionReason: event.rejectionReason,
          message: status === 'approved' ? 
            'Your event has been approved and published' : 
            'Your event has been rejected'
        });
      } catch (err) {
        // Optionally log or handle io not ready
      }

      const message = status === 'approved' ? 
        'Event approved successfully' : 
        'Event rejected';

      res.json({ message, event });

    } catch (error: any) {
      console.error('UPDATE EVENT STATUS ERROR:', error);
      res.status(500).json({ message: error.message });
    }
  }
);

// Get attendance summary for all events (Super Admin only)
router.get(
  "/attendance/summary",
  auth,
  requireRole("super_admin"),
  async (req, res) => {
    try {
      const events = await Event.find({ status: 'approved' })
        .populate('clubId', 'name')
        .sort({ date: -1 });

      const eventSummaries = await Promise.all(
        events.map(async (event) => {
          const attendanceCount = await Attendance.countDocuments({ 
            eventId: event._id 
          });
          
          const totalRegistrations = event.registrations?.length || 0;
          const attendanceRate = totalRegistrations > 0 ? 
            Math.round((attendanceCount / totalRegistrations) * 100) : 0;

          return {
            eventId: event._id,
            title: event.title,
            club: (event.clubId as any)?.name,
            date: event.date,
            venue: event.venue,
            totalRegistrations,
            totalPresent: attendanceCount,
            attendanceRate
          };
        })
      );

      res.json(eventSummaries);

    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

// Get detailed attendance for specific event (Super Admin only)
router.get(
  "/events/:eventId/attendance/detailed",
  auth,
  requireRole("super_admin"),
  async (req, res) => {
    try {
      const { eventId } = req.params;

      const event = await Event.findById(eventId)
        .populate('clubId', 'name');
      
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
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
          club: (event.clubId as any)?.name,
          date: event.date,
          venue: event.venue
        },
        stats: {
          totalRegistrations,
          totalPresent,
          attendanceRate
        },
        attendees: attendance.map(a => ({
          student: a.studentId,
          scanTime: a.scanTime
        }))
      });

    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

// Temporary test route (remove in production)
router.get("/events/test", async (req, res) => {
  try {
    const allEvents = await Event.find().lean();
    const pendingEvents = await Event.find({ status: "pending" }).lean();
    res.json({
      totalEvents: allEvents.length,
      pendingEvents: pendingEvents.length,
      events: allEvents.slice(0, 3) // Show first 3 events
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/ping", (req, res) => {
  res.json({ message: "admin routes working" });
});

export default router;