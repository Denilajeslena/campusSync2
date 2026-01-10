import { Router } from "express";
import {
  getEvents,
  registerForEvent,
  scanEvent,
  getAnalytics,
  getActivities,
} from "../controllers/student.controller";
import { auth } from "../middleware/auth";
import Event from "../models/Event";

const router = Router();

/* ---------------- PUBLIC / TEST ROUTES (TEMPORARY) ---------------- */

// Public events (no auth)
router.get("/events/public", async (req, res) => {
  try {
    const events = await Event.find({ status: "approved" }).lean();
    const eventsWithStatus = events.map((event) => ({
      ...event,
      registrationStatus: "not_registered",
    }));
    res.json(eventsWithStatus);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch public events" });
  }
});

// Test route
router.get("/events/test", async (req, res) => {
  try {
    const events = await Event.find({ status: "approved" }).lean();
    res.json({
      message: "API working",
      eventCount: events.length,
      events,
    });
  } catch (error) {
    res.status(500).json({ message: "Test route failed" });
  }
});

/* ---------------- AUTHENTICATED STUDENT ROUTES ---------------- */

router.get("/events", auth, getEvents);
router.post("/events/:eventId/register", auth, registerForEvent);
router.post("/events/:eventId/scan", auth, scanEvent);

router.get("/activities", auth, getActivities);
router.get("/analytics", auth, getAnalytics);

export default router;
