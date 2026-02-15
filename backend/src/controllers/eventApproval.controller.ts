import { Request, Response } from "express";
import Event from "../models/Event";
import { AuthRequest } from "../middleware/auth";
import { getIo, ioReady } from "../server";

export const registerForEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.params;
console.log("User role:", req.user?.role);

    // Role check
    if (req.user?.role !== "user") {
      return res.status(403).json({
        message: "Only students can register for events"
      });
    }

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    const userId = req.user!.id;

    const alreadyRegistered = event.registrations?.some(
      (id) => id.toString() === userId
    );

    if (alreadyRegistered) {
      return res.status(400).json({
        message: "Already registered for this event"
      });
    }

    event.registrations?.push(userId as any);
    await event.save();

    return res.status(200).json({
      message: "Registered successfully"
    });

  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// Get pending events (Super Admin)
export const getPendingEvents = async (req: Request, res: Response) => {
  try {
    const events = await Event.find({ status: "pending" })
      .populate("createdBy", "name email")
      .populate("club", "name slug")
      .sort({ createdAt: -1 });
    
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch pending events" });
  }
};

// Approve event (Super Admin)
export const approveEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    const event = await Event.findByIdAndUpdate(
      id,
      {
        status: "approved",
        reviewedBy: req.user?.id,
        reviewedAt: new Date()
      },
      { new: true }
    ).populate("createdBy", "name email")
     .populate("club", "name slug");
    
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    
    await ioReady;
    try {
      getIo().emit("event:approved", {
        eventId: event._id,
        title: event.title,
        clubSlug: (event.club as any)?.slug || "unknown",
        message: "Your event has been approved and published"
      });
    } catch (err) {
      // Optionally log or handle io not ready
    }
    
    res.json({ message: "Event approved and published", event });
  } catch (error) {
    res.status(500).json({ message: "Failed to approve event" });
  }
};

// Reject event (Super Admin)
export const rejectEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    const event = await Event.findByIdAndUpdate(
      id,
      {
        status: "rejected",
        reviewedBy: req.user?.id,
        reviewedAt: new Date(),
        rejectionReason: reason || "No reason provided"
      },
      { new: true }
    ).populate("createdBy", "name email")
     .populate("club", "name slug");
    
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    
    const appIo = req.app.get("io");
    if (appIo) {
      appIo.emit("event:rejected", {
        eventId: event._id,
        title: event.title,
        clubSlug: (event.club as any)?.slug || "unknown",
        reason: event.rejectionReason,
        message: "Your event has been rejected by Super Admin"
      });
    }
    
    res.json({ message: "Event rejected", event });
  } catch (error) {
    res.status(500).json({ message: "Failed to reject event" });
  }
};

// Get published events (Students)
export const getPublishedEvents = async (req: Request, res: Response) => {
  try {
    const events = await Event.find({ status: "approved" })
      .populate("club", "name slug")
      .sort({ date: 1 });
    
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch published events" });
  }
};
