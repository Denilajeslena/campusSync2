import { Request, Response } from "express";
import Event from "../models/Event";
import Registration from "../models/Registration";
import Membership from "../models/Membership"; // 👈 ADDED
import { AuthRequest } from "../middleware/auth";

/* =====================================================
   PHASE 1: SUBMIT REGISTRATION (FORM BASED)
===================================================== */
export const submitRegistration = async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const { registerNumber } = req.body;

    if (!registerNumber) {
      return res.status(400).json({ message: "Register number is required" });
    }

    if (!eventId) {
      return res.status(400).json({ message: "Event ID is required" });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check for duplicate registration
    const existingRegistration = await Registration.findOne({
      event: eventId,
      "formData.registerNumber": registerNumber
    });

    if (existingRegistration) {
      return res.status(400).json({ message: "You have already registered for this event" });
    }

    const registration = await Registration.create({
      event: eventId,
      club: event.club,
      formData: { 
        name: `Student ${registerNumber}`, 
        department: "General", 
        year: "1", 
        email: `${registerNumber.toLowerCase()}@student.edu`, 
        phone: "N/A", 
        registerNumber 
      },
      registrationStatus: "approved",
      attendance: "pending"
    });

    return res.status(201).json({
      message: "Registration successful",
      registration
    });

  } catch (error: any) {
    console.error("SUBMIT REGISTRATION ERROR:", error);
    if (error.code === 11000) {
      return res.status(400).json({ message: "You have already registered for this event" });
    }
    return res.status(500).json({ message: error.message });
  }
};

/* =====================================================
   PHASE 2: SCAN ATTENDANCE QR (FIXED + FINAL)
===================================================== */
export const scanAttendanceQR = async (req: AuthRequest, res: Response) => {

  try {
    const studentId = req.user?.id;
    const { eventId, token } = req.body;

    let finalEventId = eventId;
    let finalToken = token;
    
    if (typeof req.body === 'string') {
      try {
        const qrData = JSON.parse(req.body);
        finalEventId = qrData.eventId;
        finalToken = qrData.token || qrData.sessionId;
      } catch {
        return res.status(400).json({ error: "Invalid QR code format" });
      }
    }

    if (!studentId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!finalEventId || !finalToken) {
      return res.status(400).json({ error: "eventId and token required" });
    }

    const event = await Event.findById(finalEventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    if (event.qrToken !== finalToken) {
      return res.status(400).json({ error: "Invalid QR code" });
    }
    const now = new Date();
    if (!event.qrExpiresAt || event.qrExpiresAt < now) {
      return res.status(400).json({ error: "QR code expired" });
    }
    if (!event.qrActive) {
      return res.status(400).json({ error: "QR code is not active" });
    }

    const registration = await Registration.findOne({
      event: finalEventId,
      attendance: { $ne: "present" },
      $or: [
        {
          registrationStatus: "approved",
          "formData.email": req.user?.email
        },
        {
          status: "approved",
          student: req.user?.id
        }
      ]
    });

    if (!registration) {
      return res.status(403).json({
        error: "No approved registration found for this user"
      });
    }

    registration.attendance = "present";
    await registration.save();

    try {
      const io = req.app.get("io");
      if (io) {
        const presentCount = await Registration.countDocuments({ event: finalEventId, attendance: "present" });
        const totalRegistrations = await Registration.countDocuments({ event: finalEventId });
        const timelineDocs = await Registration.find({ event: finalEventId, attendance: "present" })
          .sort({ updatedAt: 1 })
          .select("updatedAt");
        const timeline = timelineDocs.map((r, i) => ({
          time: new Date(r.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          present: i + 1
        }));
        io.emit("attendance_update", {
          eventId: finalEventId,
          presentCount,
          totalRegistrations,
          timeline
        });
      }
    } catch (e) {
      console.error("Socket emit error:", e);
    }

    return res.json({
      message: "Attendance marked successfully ✅"
    });

  } catch (error: any) {
    console.error("SCAN ATTENDANCE ERROR:", error);
    return res.status(500).json({ error: error.message });
  }
};

/* =====================================================
   GET REGISTRATION STATUS (BY EMAIL)
===================================================== */
export const getRegistrationStatus = async (req: Request, res: Response) => {
  try {
    const { eventId, email } = req.query;

    if (!eventId || !email) {
      return res.status(400).json({ message: "eventId and email required" });
    }

    const registration = await Registration.findOne({
      event: eventId,
      "formData.email": email
    });

    if (!registration) {
      return res.status(404).json({ message: "Registration not found" });
    }

    return res.json(registration);

  } catch (error: any) {
    return res.status(500).json({ message: error.message });
  }
};

/* =====================================================
   GET MY REGISTRATIONS (EMAIL BASED)
===================================================== */
export const getMyRegistrations = async (req: Request, res: Response) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const registrations = await Registration.find({
      "formData.email": email
    })
      .populate("event", "title date location")
      .sort({ createdAt: -1 });

    return res.json(registrations);

  } catch (error: any) {
    console.error("GET MY REGISTRATIONS ERROR:", error);
    return res.status(500).json({ message: error.message });
  }
};


/* =====================================================
   GET STUDENT ANALYTICS (DASHBOARD)
===================================================== */
export const getStudentAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const userEmail = req.user?.email;
    const userId = req.user?.id;

    if (!userEmail || !userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const totalRegisteredEvents = await Registration.countDocuments({
      "formData.email": userEmail
    });

    const totalAttendedEvents = await Registration.countDocuments({
      "formData.email": userEmail,
      attendance: "present"
    });

    const joinedClubsCount = await Membership.countDocuments({
      userId: userId
    });

    return res.json({
      totalRegisteredEvents,
      totalAttendedEvents,
      joinedClubsCount
    });

  } catch (error: any) {
    console.error("GET ANALYTICS ERROR:", error);
    return res.status(500).json({ message: error.message });
  }
};
