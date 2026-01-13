import { Router } from "express";
import { auth } from "../middleware/auth";
import { requireRole } from "../middleware/role";
import { updateEventStatus, getPendingEvents } from "../controllers/admin.controller";
import Event from "../models/Event";

const router = Router();

// 📋 Get pending events for approval
router.get(
  "/events/pending",
  auth,
  requireRole("admin", "super_admin"),
  getPendingEvents
);

// 🔧 Temporary test route (remove in production)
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

// 🛡️ Admin approves / rejects events
router.patch(
  "/events/:eventId/status",
  auth,
  requireRole("admin","super_admin"),
  updateEventStatus
);
router.get("/ping", (req, res) => {
  res.json({ message: "admin routes working" });
});


export default router;
