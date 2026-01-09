import { Router } from "express";
import { auth } from "../middleware/auth";
import { getEvents, registerEvent, getStudentAnalytics } from "../controllers/student.controller";
import Attendance from "../models/Attendance";
import Analytics from "../models/Analytics";

const router = Router();

router.get("/events", auth, getEvents);
router.post("/events/:id/register", auth, registerEvent);
router.get("/analytics", auth, getStudentAnalytics);

// QR scan attendance
router.post("/events/:eventId/scan", auth, async (req: any, res) => {
  const { eventId } = req.params;
  const userId = req.user.id;

  // Prevent duplicate scan
  const alreadyScanned = await Attendance.findOne({
    eventId,
    userId
  });

  if (alreadyScanned) {
    return res.status(400).json({ message: "Attendance already marked" });
  }

  // Mark attendance
  await Attendance.create({
    eventId,
    userId
  });

  // Update analytics
  await Analytics.updateOne(
    { eventId },
    { $inc: { totalAttendance: 1 } },
    { upsert: true }
  );

  res.json({ message: "Attendance marked successfully" });
});

export default router;
