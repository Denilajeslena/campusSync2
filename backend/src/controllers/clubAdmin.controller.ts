import Club from "../models/Club";
import { Request, Response } from "express";
import mongoose from "mongoose";
import { AuthRequest } from "../middleware/auth";
import Event from "../models/Event";
import Registration from "../models/Registration";
import Notification from "../models/Notification";
import QRCode from "qrcode";
import crypto from "crypto";

const QR_SECRET = process.env.QR_SECRET || "super_secret_key_change_this";

// Helper: Assert club ownership
export function assertClubOwnership(req: AuthRequest, clubId: string | mongoose.Types.ObjectId) {
  if (req.user?.role === "club_admin" && req.user?.clubId !== clubId.toString()) {
    const err: any = new Error("Forbidden: Club admin cannot access other clubs");
    err.status = 403;
    throw err;
  }
}

/* =========================
   GET MY CLUB (CLUB ADMIN)
========================= */
export const getMyClub = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.clubId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const club = await Club.findById(req.user.clubId);

    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }

    return res.json(club);
  } catch (error: any) {
    console.error("MY CLUB ERROR:", error);
    return res.status(500).json({ message: error.message });
  }
};

/* =========================
   CREATE EVENT
========================= */
export const createEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, date, startTime, endTime, venue, capacity, category } = req.body;
    
    console.log('Received event data:', req.body);
    
    if (!title || !date || !startTime || !endTime || !venue || !capacity) {
      return res.status(400).json({ 
        message: "Missing required fields",
        required: ['title', 'date', 'startTime', 'endTime', 'venue', 'capacity'],
        received: { title, date, startTime, endTime, venue, capacity }
      });
    }

    if (!req.user?.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!req.user.clubId) {
      return res.status(400).json({ message: "No club assigned" });
    }

    if (endTime <= startTime) {
      return res.status(400).json({ message: "End time must be after start time" });
    }

    const eventCode = `EVT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    const event = await Event.create({
      title,
      description: description || "",
      date: new Date(date),
      startTime,
      endTime,
      venue,
      capacity: Number(capacity),
      maxParticipants: Number(capacity),
      category: category || "Other",
      status: "pending",
      createdBy: req.user.id,
      club: req.user.clubId,
      clubId: req.user.clubId,
      eventCode
    });
    
    await event.populate("club", "name slug");
    
    await ioReady;
    try {
      getIo().emit("event:pending", event);
    } catch (err) {
      // Optionally log or handle io not ready
    }
    
    return res.status(201).json({ 
      message: "Event sent for approval",
      event 
    });
  } catch (error: any) {
    console.error("CREATE EVENT ERROR:", error.message, error.stack);
    return res.status(500).json({ 
      message: error.message,
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

/* =========================
   UPDATE EVENT
========================= */
export const updateEvent = async (req: AuthRequest, res: Response) => {
  try {
    const eventId = req.params.id;
    const { title, description, venue, capacity, date, startTime, endTime } = req.body;

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (event.club.toString() !== req.user?.clubId) {
      return res.status(403).json({ message: "Not allowed to edit this event" });
    }

    if (event.createdBy.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not allowed to edit this event" });
    }

    event.title = title;
    event.description = description;
    event.venue = venue;
    event.capacity = Number(capacity);
    event.date = new Date(date);
    event.startTime = startTime;
    event.endTime = endTime;

    if (event.status === "approved") {
      event.status = "pending";
    }

    await event.save();

    await ioReady;
    try {
      if (event.status === "pending") {
        getIo().emit("event:pending", event);
      }
    } catch (err) {
      // Optionally log or handle io not ready
    }

    return res.json({
      message: "Event updated successfully",
      event
    });
  } catch (err: any) {
    console.error("EDIT EVENT ERROR:", err);
    return res.status(500).json({ message: err.message });
  }
};

/* =========================
   DELETE EVENT
========================= */
export const deleteEvent = async (req: AuthRequest, res: Response) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (event.club.toString() !== req.user?.clubId) {
      return res.status(403).json({ message: "Not allowed to delete this event" });
    }

    if (event.createdBy.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not allowed to delete this event" });
    }

    await Registration.deleteMany({ event: event._id });
    await event.deleteOne();

    await ioReady;
    try {
      getIo().emit("event:deleted", req.params.id);
    } catch (err) {
      // Optionally log or handle io not ready
    }

    return res.json({ message: "Event deleted successfully" });
  } catch (err: any) {
    console.error("DELETE EVENT ERROR:", err);
    return res.status(500).json({ message: err.message });
  }
};

/* =========================
   GET EVENT BY ID (SAFE)
========================= */
export const getEventById = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    // Ownership check for club_admin
    try {
      assertClubOwnership(req, event.club);
    } catch (err: any) {
      return res.status(403).json({ message: err.message });
    }
    res.json(event);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

/* =========================
   GET CLUB ADMIN EVENTS
========================= */
export const getClubAdminEvents = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (req.user.role === "club_admin") {
      if (!req.user.clubId) {
        return res.status(404).json({ message: "No club assigned" });
      }
      const events = await Event.find({
        club: req.user.clubId
      }).sort({ date: 1 });

      return res.status(200).json(events);
    }

    const events = await Event.find({
      createdBy: req.user.id
    }).sort({ date: 1 });

    res.status(200).json(events);
  } catch (error: any) {
    console.error('GET CLUB ADMIN EVENTS ERROR:', error);
    res.status(500).json({ message: error.message });
  }
};

/* =========================
   PENDING REGISTRATIONS
========================= */
export const getPendingRegistrations = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.clubId) {
      return res.status(404).json({ message: "No club assigned" });
    }

    const registrations = await Registration.find({
      club: req.user.clubId,
      registrationStatus: "pending"
    })
      .populate("event", "title")
      .sort({ submittedAt: -1 });

    res.json(registrations);
  } catch (error: any) {
    console.error('GET PENDING REGISTRATIONS ERROR:', error);
    res.status(500).json({ message: error.message });
  }
};

/* =========================
   EVENT REGISTRATIONS
========================= */
export const getEventRegistrations = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    // Ownership check for club_admin
    try {
      assertClubOwnership(req, event.club);
    } catch (err: any) {
      return res.status(403).json({ message: err.message });
    }
    const registrations = await Registration.find({ event: eventId }).sort({ submittedAt: -1 });
    res.json(registrations);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

/* =========================
   APPROVE REGISTRATION
========================= */
export const approveRegistration = async (req: AuthRequest, res: Response) => {
  try {
    const { registrationId } = req.params;

    const registration = await Registration.findByIdAndUpdate(
      registrationId,
      {
        registrationStatus: "approved",
        approvedAt: new Date()
      },
      { new: true }
    ).populate("event", "title");

    if (!registration) {
      return res.status(404).json({ message: "Registration not found" });
    }

    await Notification.create({
      studentEmail: registration.formData.email,
      title: "Registration Approved",
      message: `Your registration for ${(registration.event as any).title} has been approved.`,
      type: "registration_approved",
      eventId: (registration.event as any)._id
    });

    res.json({ message: "Registration approved", registration });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

/* =========================
   REJECT REGISTRATION
========================= */
export const rejectRegistration = async (req: AuthRequest, res: Response) => {
  try {
    const { registrationId } = req.params;

    const registration = await Registration.findByIdAndUpdate(
      registrationId,
      { registrationStatus: "rejected" },
      { new: true }
    ).populate("event", "title");

    if (!registration) {
      return res.status(404).json({ message: "Registration not found" });
    }

    await Notification.create({
      studentEmail: registration.formData.email,
      title: "Registration Rejected",
      message: `Your registration for ${(registration.event as any).title} has been rejected.`,
      type: "registration_rejected",
      eventId: (registration.event as any)._id
    });

    res.json({ message: "Registration rejected", registration });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

/* =========================
   GENERATE ATTENDANCE QR
========================= */
export const generateAttendanceQR = async (req: AuthRequest, res: Response) => {
  try {
   const { eventId } = req.params;

const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (event.status !== "approved") {
      return res.status(400).json({ message: "Event not approved" });
    }

    if (
  req.user?.role !== "club_admin" ||
  event.club.toString() !== req.user.clubId
) {
  return res.status(403).json({ message: "Not authorized" });
}

    // 🔥 10-second rotating window
    const timestamp = Math.floor(Date.now() / 10000);

    const token = crypto
      .createHmac("sha256", QR_SECRET)
     .update(eventId + timestamp)

      .digest("hex");

    return res.json({
      eventId,
      timestamp,
      token
    });

  } catch (error) {
    res.status(500).json({ message: "QR generation failed" });
  }
};

/* =========================
   END ATTENDANCE QR
========================= */
export const endAttendanceQR = async (req: AuthRequest, res: Response) => {
  try {
    const { eventCode } = req.params;

    const event = await Event.findOne({ eventCode });
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    event.qrActive = false;
    event.attendanceEndAt = new Date();
    await event.save();

    return res.status(200).json({ message: "Attendance QR ended successfully" });
  } catch (error: any) {
    console.error(error);
    return res.status(500).json({ message: "Failed to end attendance QR" });
  }
};

/* =========================
   ATTENDANCE REPORT
========================= */
export const getAttendanceReport = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    // Ownership check for club_admin
    try {
      assertClubOwnership(req, event.club);
    } catch (err: any) {
      return res.status(403).json({ message: err.message });
    }
    const registrations = await Registration.find({ event: eventId, registrationStatus: "approved" });
    const stats = {
      totalApproved: registrations.length,
      present: registrations.filter((r: any) => r.attendance === "present").length,
      absent: registrations.filter((r: any) => r.attendance === "absent").length,
      pending: registrations.filter((r: any) => r.attendance === "pending").length
    };
    res.json({ registrations, stats });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

/* =========================
   CLUB DASHBOARD STATS
========================= */
export const getClubDashboardStats = async (req: AuthRequest, res: Response) => {
  try {
    const clubId = req.user?.clubId;
    if (!clubId) {
      return res.status(404).json({ message: "No club assigned" });
    }
    const events = await Event.find({ club: clubId });
    const totalEvents = events.length;
    const now = new Date();
    const upcomingEvents = events.filter(e => e.date >= now).length;
    const pastEvents = events.filter(e => e.date < now).length;
    const registrations = await Registration.find({ club: clubId });
    const pendingRegistrations = registrations.filter(r => r.registrationStatus === "pending").length;
    res.json({ totalEvents, upcomingEvents, pastEvents, pendingRegistrations });
  } catch (error: any) {
    console.error('GET CLUB DASHBOARD STATS ERROR:', error);
    res.status(500).json({ message: error.message });
  }
};

/* =========================
   GET CLUB DASHBOARD STATS BY SLUG
========================= */
export const getClubDashboardStatsBySlug = async (req: Request, res: Response) => {
  try {
    const { clubSlug } = req.params;
    const club = await Club.findOne({ slug: clubSlug });
    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }
    try {
      assertClubOwnership(req as AuthRequest, club._id);
    } catch (err: any) {
      return res.status(403).json({ message: err.message });
    }
    
    const clubId = club._id;
    const events = await Event.find({ club: clubId });
    const totalEvents = events.length;
    const registrations = await Registration.find({ club: clubId });
    const totalRegistrations = registrations.length;
    const presentCount = registrations.filter(r => r.attendance === "present").length;
    const attendanceTimeline = registrations
      .filter(r => r.attendance === "present")
      .sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime())
      .map((r, i) => ({
        time: new Date(r.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        present: i + 1
      }));
    const utilizationRate = totalRegistrations > 0 ? Math.round((presentCount / totalRegistrations) * 100) : 0;
    return res.json({
      totalRegistrations,
      presentCount,
      totalEvents,
      utilizationRate,
      attendanceTimeline
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({ message });
  }
};

/* =========================
   GET CLUB EVENTS BY SLUG
========================= */
export const getClubEventsBySlug = async (req: Request, res: Response) => {
  try {
    const { clubSlug } = req.params;
    let limit = 0;
    if (typeof req.query.limit === "string") {
      limit = parseInt(req.query.limit, 10) || 0;
    }
    const club = await Club.findOne({ slug: clubSlug });
    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }
    // Ownership check for club_admin
    try {
      assertClubOwnership(req as AuthRequest, club._id);
    } catch (err: any) {
      return res.status(403).json({ message: err.message });
    }
    
    const clubId = club._id;
    const query = Event.find({ club: clubId }).sort({ date: -1 });
    if (limit > 0) query.limit(limit);
    const events = await query.exec();
    return res.json(events);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({ message });
  }
};

/* =========================
   GET ATTENDANCE ANALYTICS
========================= */
export const getAttendanceAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const clubId = req.user?.clubId;
    if (!clubId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const events = await Event.find({ club: clubId });
    const totalEvents = events.length;

    const registrations = await Registration.find({ club: clubId });
    const totalRegistrations = registrations.length;
    const presentCount = registrations.filter(r => r.attendance === "present").length;

    const eventAttendance = events.map(event => {
      const present = registrations.filter(r => r.event.toString() === event._id.toString() && r.attendance === "present").length;
      return {
        eventId: event._id,
        title: event.title,
        present
      };
    });

    const avgAttendance = totalRegistrations > 0 ? Math.round((presentCount / totalRegistrations) * 100) : 0;
    const utilizationRate = totalRegistrations > 0 ? (presentCount / totalRegistrations) * 100 : 0;

    return res.json({
      totalRegistrations,
      presentCount,
      avgAttendance,
      utilizationRate,
      eventAttendance
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

/* =========================
   GET EVENT ANALYTICS
========================= */
export const getEventAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });
    const totalRegistrations = await Registration.countDocuments({ event: eventId });
    const presentCount = await Registration.countDocuments({ event: eventId, attendance: "present" });
    const attendancePercent = totalRegistrations ? Math.round((presentCount / totalRegistrations) * 100) : 0;
    
    const timelineDocs = await Registration.find({ event: eventId, attendance: "present" })
      .sort({ updatedAt: 1 })
      .select("updatedAt");
    const timeline = timelineDocs.map((r, i) => ({
      time: new Date(r.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      present: i + 1
    }));
    res.json({
      event: { title: event.title },
      totalRegistrations,
      presentCount,
      attendancePercent,
      timeline
    });
  } catch (e) {
    res.status(500).json({ message: "Failed to get analytics" });
  }
};

/* =========================
   GET CLUB MEMBERS BY SLUG
========================= */
export const getClubMembersBySlug = async (req: Request, res: Response) => {
  try {
    const { clubSlug } = req.params;
    const club = await Club.findOne({ slug: clubSlug }).populate('members', 'name email role department year');
    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }
    // Ownership check for club_admin
    try {
      assertClubOwnership(req as AuthRequest, club._id);
    } catch (err: any) {
      return res.status(403).json({ message: err.message });
    }
    
    return res.json(club.members || []);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({ message });
  }
};