import { Request, Response } from "express";
import Event from "../models/Event";
import Registration from "../models/Registration";
import Membership from "../models/Membership"; // 👈 ADDED
import { AuthRequest } from "../middleware/auth";
import crypto from "crypto";

const QR_SECRET = process.env.QR_SECRET || "super_secret_key_change_this";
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
   const { eventCode, timestamp, token } = req.body;

const event = await Event.findOne({ eventCode });
if (!event) {
  return res.status(404).json({ error: "Event not found" });
}

    if (!studentId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!eventCode || !timestamp || !token) {
      return res.status(400).json({ message: "Invalid QR data" });
    }


    if (!event || event.status !== "approved") {
      return res.status(404).json({ message: "Event not valid" });
    }

    // ⏱ Check 10-second window
    const currentWindow = Math.floor(Date.now() / 60000);

    if (Math.abs(currentWindow - timestamp) > 1) {
      return res.status(400).json({ message: "QR expired" });
    }

    // 🔐 Recreate HMAC token
    const expectedToken = crypto
      .createHmac("sha256", QR_SECRET)
      .update(eventCode + timestamp)
      .digest("hex");

    if (expectedToken !== token) {
      return res.status(400).json({ message: "Invalid QR token" });
    }

    // ✅ Find approved registration
    const registration = await Registration.findOne({
  event: event._id,   // 🔥 THIS is important
  registrationStatus: "approved",
  "formData.email": req.user?.email,
  attendance: { $ne: "present" }
});

    if (!registration) {
      return res.status(403).json({
        message: "No approved registration found"
      });
    }

    registration.attendance = "present";
    await registration.save();

    return res.json({
      message: "Attendance marked successfully ✅"
    });

  } catch (error: any) {
    console.error("SCAN ATTENDANCE ERROR:", error);
    return res.status(500).json({ message: error.message });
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
/* =====================================================
   GET STUDENT CLUB EVENTS (ONLY THEIR CLUB)
===================================================== */
export const getStudentClubEvents = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.clubId) {
      return res.status(400).json({ message: "Student not assigned to any club" });
    }

    const events = await Event.find({
      club: req.user.clubId,
      status: "approved"
    }).sort({ date: 1 });

    return res.json(events);

  } catch (error: any) {
    console.error("GET STUDENT CLUB EVENTS ERROR:", error);
    return res.status(500).json({ message: error.message });
  }
};

