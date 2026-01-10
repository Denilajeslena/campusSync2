import { Request, Response } from "express";
import Event from "../models/Event";
import Registration from "../models/Registration";

/* ---------------- EVENTS LIST ---------------- */

export const getEvents = async (req: any, res: Response) => {
  try {
    const studentId = req.user._id;

    const events = await Event.find({ status: "approved" }).lean();

    const registrations = await Registration.find({
      student: studentId,
    }).lean();

    const registrationMap = new Map(
      registrations.map((r) => [r.event.toString(), r.status])
    );

    const eventsWithStatus = events.map((event) => ({
      ...event,
      registrationStatus:
        registrationMap.get(event._id.toString()) || "not_registered",
    }));

    res.json(eventsWithStatus);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch events" });
  }
};

/* ---------------- EVENT REGISTRATION ---------------- */

export const registerForEvent = async (req: any, res: Response) => {
  try {
    const studentId = req.user._id;
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const registration = await Registration.create({
      student: studentId,
      event: eventId,
    });

    res.status(201).json({
      message: "Registration submitted for approval",
      registration,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "You have already registered for this event" });
    }

    res.status(500).json({ message: "Failed to register for event" });
  }
};

/* ---------------- QR SCAN PLACEHOLDER ---------------- */

export const scanEvent = async (req: Request, res: Response) => {
  res.json({ message: "QR scan feature coming soon" });
};

/* ---------------- STUDENT ACTIVITIES ---------------- */

export const getActivities = async (req: any, res: Response) => {
  try {
    const studentId = req.user._id;

    const registrations = await Registration.find({
      student: studentId,
    })
      .populate("event", "title date category")
      .lean();

    const activities = registrations.map((r: any) => ({
      eventId: r.event?._id,
      eventTitle: r.event?.title,
      eventDate: r.event?.date,
      category: r.event?.category,
      registrationStatus: r.status,
      attendanceStatus: r.attendance,
    }));

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch activities" });
  }
};

/* ---------------- STUDENT ANALYTICS ---------------- */

export const getAnalytics = async (req: any, res: Response) => {
  try {
    const studentId = req.user._id;

    const registrations = await Registration.find({
      student: studentId,
    }).lean();

    const totalEvents = registrations.length;

    const present = registrations.filter(
      (r) => r.attendance === "present"
    ).length;

    const absent = registrations.filter(
      (r) => r.attendance === "absent"
    ).length;

    const pending = registrations.filter(
      (r) => r.attendance === "pending"
    ).length;

    const attendancePercentage =
      totalEvents === 0
        ? 0
        : Math.round((present / totalEvents) * 100);

    res.json({
      totalEvents,
      present,
      absent,
      pending,
      attendancePercentage,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch analytics" });
  }
};
