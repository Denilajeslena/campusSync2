import { Request, Response } from "express";
import Event from "../models/Event";
import { AuthRequest } from "../middleware/auth";

/**
 * 📋 GET PENDING EVENTS (Admin Dashboard)
 */
export const getPendingEvents = async (req: AuthRequest, res: Response) => {
  try {
    console.log("🔍 Fetching pending events...");
    
    const events = await Event.find({ status: "pending" })
      .populate("createdBy", "name email")
      .populate("club", "name")
      .sort({ createdAt: -1 })
      .lean();

    console.log(`📊 Found ${events.length} pending events`);
    
    res.json(events);
  } catch (error) {
    console.error("❌ Fetch pending events error:", error);
    res.status(500).json({ message: "Failed to fetch pending events" });
  }
};

/**
 * 🛡️ APPROVE / REJECT EVENT (Admin only)
 */
export const updateEventStatus = async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const { status, rejectionReason } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const updateData: any = { status };
    if (status === "rejected" && rejectionReason) {
      updateData.rejectionReason = rejectionReason;
    }

    const event = await Event.findByIdAndUpdate(
      eventId,
      updateData,
      { new: true }
    );

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Import getIo and ioReady from server
    // @ts-ignore
    const { getIo, ioReady } = require("../server");
    await ioReady;
    if (status === "approved") {
      getIo().emit("event:approved", event);
    } else {
      getIo().emit("event:rejected", event);
    }

    return res.json({
      message: `Event ${status} successfully`,
      event,
    });
  } catch (error) {
    console.error("❌ Admin event status error:", error);
    return res.status(500).json({ message: "Failed to update event status" });
  }
}
