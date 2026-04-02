import Club from "../models/Club";
import { Request, Response } from "express";
import mongoose from "mongoose";
import { AuthRequest } from "../middleware/auth";
import Event from "../models/Event";
import Registration from "../models/Registration";
import Notification from "../models/Notification";
import User from "../models/User";
import Attendance from "../models/Attendance";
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
    
    const appIo = req.app.get("io");
    if (appIo) {
      appIo.emit("event:pending", event);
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

  const appIo = req.app.get("io");
if (appIo && event.status === "pending") {
  appIo.emit("event:pending", event);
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

  const appIo = req.app.get("io");
if (appIo) {
  appIo.emit("event:deleted", req.params.id);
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

/* =========================
   ADMIN STUDENT APPROVAL APIs
========================= */
export const getPendingStudentRegistrations = async (req: AuthRequest, res: Response) => {
  try {
    const status = typeof req.query.status === "string" ? req.query.status : "pending";
    console.log("[ADMIN] Query status:", status);

    const users = await User.find({ role: "student", status })
      .select("_id firstName lastName name email department year yearOfStudy registerNumber phoneNumber status createdAt approvedAt rejectedAt residencyType hostelName roomNumber wardenName wardenPhone busNumber busTime talents fieldOfInterest spiritualCommitment")
      .sort({ createdAt: -1 })
      .lean();

    console.log("[ADMIN] Result:", users);

    const formattedUsers = users.map((user: any) => ({
      _id: user._id,
      firstName: user.firstName || user.name || "",
      lastName: user.lastName || "",
      name: user.name || "",
      email: user.email,
      department: user.department || "",
      year: user.year || user.yearOfStudy || "",
      yearOfStudy: user.yearOfStudy || user.year || "",
      registerNumber: user.registerNumber || "",
      phoneNumber: user.phoneNumber || "",
      status: user.status,
      createdAt: user.createdAt,
      approvedAt: user.approvedAt || null,
      rejectedAt: user.rejectedAt || null,
      residencyType: user.residencyType || "",
      hostelName: user.hostelName || "",
      roomNumber: user.roomNumber || "",
      wardenName: user.wardenName || "",
      wardenPhone: user.wardenPhone || "",
      busNumber: user.busNumber || "",
      busTime: user.busTime || "",
      talents: Array.isArray(user.talents) ? user.talents : [],
      fieldOfInterest: Array.isArray(user.fieldOfInterest) ? user.fieldOfInterest : [],
      spiritualCommitment: user.spiritualCommitment || ""
    }));

    return res.status(200).json(formattedUsers);
  } catch (error: any) {
    console.error("[ADMIN][REGISTRATIONS] fetch failed:", error);
    return res.status(500).json({ message: "Failed to fetch registrations" });
  }
};

export const approveStudentRegistration = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    console.log("[ADMIN][APPROVAL] approve action:", { userId: id, adminId: req.user?.id });

    const updated = await User.findByIdAndUpdate(
      id,
      {
        status: "approved",
        approvedAt: new Date(),
        rejectedAt: null
      },
      { new: true }
    ).select("firstName lastName name email status approvedAt");

    if (!updated) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "Registration approved", user: updated });
  } catch (error: any) {
    console.error("[ADMIN][APPROVAL] approve failed:", error);
    return res.status(500).json({ message: "Failed to approve registration" });
  }
};

export const rejectStudentRegistration = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    console.log("[ADMIN][APPROVAL] reject action:", { userId: id, adminId: req.user?.id });

    const updated = await User.findByIdAndUpdate(
      id,
      {
        status: "rejected",
        rejectedAt: new Date(),
        approvedAt: null
      },
      { new: true }
    ).select("firstName lastName name email status rejectedAt");

    if (!updated) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "Registration rejected", user: updated });
  } catch (error: any) {
    console.error("[ADMIN][APPROVAL] reject failed:", error);
    return res.status(500).json({ message: "Failed to reject registration" });
  }
};

export const getAdminAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const studentQuery = { role: { $in: ["student", "user"] } };

    const [
      totalRegistrations,
      approvedCount,
      pendingCount,
      rejectedCount,
      departmentAgg,
      eventAgg,
      attendanceDocs,
      approvedUsers
    ] = await Promise.all([
      User.countDocuments(studentQuery),
      User.countDocuments({ ...studentQuery, status: "approved" }),
      User.countDocuments({ ...studentQuery, status: "pending" }),
      User.countDocuments({ ...studentQuery, status: "rejected" }),
      User.aggregate([
        { $match: studentQuery },
        { $group: { _id: { $ifNull: ["$department", "Unknown"] }, value: { $sum: 1 } } },
        { $project: { _id: 0, name: "$_id", value: 1 } },
        { $sort: { value: -1 } }
      ]),
      Registration.aggregate([
        {
          $lookup: {
            from: "events",
            localField: "event",
            foreignField: "_id",
            as: "eventData"
          }
        },
        { $unwind: { path: "$eventData", preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: { $ifNull: ["$eventData.title", "Unknown Event"] },
            value: { $sum: 1 }
          }
        },
        { $project: { _id: 0, name: "$_id", value: 1 } },
        { $sort: { value: -1 } }
      ]),
      Attendance.find({ scanTime: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } })
        .select("scanTime")
        .lean(),
      User.find({ ...studentQuery, status: "approved", approvedAt: { $ne: null } })
        .select("createdAt approvedAt")
        .lean()
    ]);

    const dayLabels: string[] = [];
    const dayMap = new Map<string, number>();
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dayLabels.push(key);
      dayMap.set(key, 0);
    }

    for (const attendance of attendanceDocs) {
      const key = new Date(attendance.scanTime).toISOString().slice(0, 10);
      if (dayMap.has(key)) {
        dayMap.set(key, (dayMap.get(key) || 0) + 1);
      }
    }

    const attendanceTrend = dayLabels.map((key) => ({
      day: new Date(key).toLocaleDateString("en", { weekday: "short" }),
      value: dayMap.get(key) || 0
    }));

    const approvalDurations = approvedUsers
      .map((u: any) => {
        if (!u.approvedAt || !u.createdAt) return null;
        return (new Date(u.approvedAt).getTime() - new Date(u.createdAt).getTime()) / (1000 * 60 * 60);
      })
      .filter((v: number | null): v is number => typeof v === "number" && v >= 0);

    const avgApprovalTime = approvalDurations.length
      ? Math.round((approvalDurations.reduce((a, b) => a + b, 0) / approvalDurations.length) * 10) / 10
      : 0;

    return res.status(200).json({
      totalRegistrations,
      approvedCount,
      pendingCount,
      rejectedCount,
      departmentDistribution: departmentAgg,
      registrationsPerEvent: eventAgg,
      attendanceTrend,
      avgApprovalTime
    });
  } catch (error: any) {
    console.error("[ADMIN][ANALYTICS] failed:", error);
    return res.status(500).json({ message: "Failed to load analytics" });
  }
};