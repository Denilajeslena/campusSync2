import { Request, Response } from "express";
import Event from "../models/Event";
import Registration from "../models/Registration";
import Analytics from "../models/Analytics";
import Attendance from "../models/Attendance";

export const getEvents = async (_: Request, res: Response) => {
  try {
    const events = await Event.find({ status: "approved" });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch events" });
  }
};

export const registerEvent = async (req: any, res: Response) => {
  try {
    const existing = await Registration.findOne({
      userId: req.user.id,
      eventId: req.params.id
    });
    
    if (existing) {
      return res.status(400).json({ message: "Already registered" });
    }

    await Registration.create({
      userId: req.user.id,
      eventId: req.params.id
    });
    
    await Analytics.findOneAndUpdate(
      { eventId: req.params.id },
      { $inc: { totalRegistrations: 1 } },
      { upsert: true }
    );
    
    res.json({ message: "Registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Registration failed" });
  }
};

export const getStudentAnalytics = async (req: any, res: any) => {
  try {
    console.log("Student analytics hit");

    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = req.user.id;

    const totalRegistered = await Registration.countDocuments({ userId });
    const totalAttended = await Attendance.countDocuments({ userId });

    return res.json({
      totalRegisteredEvents: totalRegistered,
      totalAttendedEvents: totalAttended
    });
  } catch (err) {
    console.error("STUDENT ANALYTICS ERROR:", err);
    return res.status(500).json({ message: "Analytics failed" });
  }
};

