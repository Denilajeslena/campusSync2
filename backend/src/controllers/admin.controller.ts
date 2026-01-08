import { Response } from "express";
import Club from "../models/Club";
import Event from "../models/Event";
import Analytics from "../models/Analytics";

export const approveEvent = async (req: any, res: Response) => {
  await Event.findByIdAndUpdate(req.params.eventId, { status: "approved" });
  res.json({ message: "Event approved" });
};

export const rejectEvent = async (req: any, res: Response) => {
  await Event.findByIdAndUpdate(req.params.eventId, { status: "rejected" });
  res.json({ message: "Event rejected" });
};

export const getPlatformAnalytics = async (req: any, res: Response) => {
  const totalClubs = await Club.countDocuments();
  const totalEvents = await Event.countDocuments();
  const pendingEvents = await Event.countDocuments({ status: "pending" });
  const approvedEvents = await Event.countDocuments({ status: "approved" });

  const analytics = await Analytics.aggregate([
    {
      $group: {
        _id: null,
        totalRegistrations: { $sum: "$totalRegistrations" },
        totalAttendance: { $sum: "$totalAttendance" }
      }
    }
  ]);

  res.json({
    totalClubs,
    totalEvents,
    pendingEvents,
    approvedEvents,
    totalRegistrations: analytics[0]?.totalRegistrations || 0,
    totalAttendance: analytics[0]?.totalAttendance || 0
  });
};