import { Response } from "express";
import Event from "../models/Event";
import Analytics from "../models/Analytics";

export const createEvent = async (req: any, res: Response) => {
  const event = await Event.create({
    ...req.body,
    clubId: req.params.clubId,
    status: "pending"
  });
  res.status(201).json(event);
};

export const getClubAnalytics = async (req: any, res: Response) => {
  const { clubId } = req.params;

  const totalEvents = await Event.countDocuments({ clubId });
  const pendingEvents = await Event.countDocuments({ clubId, status: "pending" });
  const approvedEvents = await Event.countDocuments({ clubId, status: "approved" });

  const analytics = await Analytics.aggregate([
    {
      $lookup: {
        from: "events",
        localField: "eventId",
        foreignField: "_id",
        as: "event"
      }
    },
    { $unwind: "$event" },
    { $match: { "event.clubId": clubId } },
    {
      $group: {
        _id: null,
        totalRegistrations: { $sum: "$totalRegistrations" },
        totalAttendance: { $sum: "$totalAttendance" }
      }
    }
  ]);

  res.json({
    totalEvents,
    pendingEvents,
    approvedEvents,
    totalRegistrations: analytics[0]?.totalRegistrations || 0,
    totalAttendance: analytics[0]?.totalAttendance || 0
  });
};