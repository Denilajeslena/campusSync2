import { Response } from "express";
import { generateQRToken } from "../lib/qrToken";
import Event from "../models/Event";
import Registration from "../models/Registration";
import Notification from "../models/Notification";
import { AuthRequest } from "../middleware/auth";

// Get pending registrations for club admin's events
export const getPendingRegistrations = async (req: AuthRequest, res: Response) => {
  try {
    const clubAdminId = req.user!._id;
    
    // Get all events created by this club admin
    const events = await Event.find({ createdBy: clubAdminId }).select('_id title');
    const eventIds = events.map(e => e._id);
    
    // Get all pending registrations for these events
    const registrations = await Registration.find({
      event: { $in: eventIds },
      registrationStatus: "pending"
    })
    .populate('event', 'title')
    .sort({ submittedAt: -1 });
    
    res.json(registrations);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Get all registrations for an event
export const getEventRegistrations = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.params;
    
    const registrations = await Registration.find({ event: eventId })
      .sort({ submittedAt: -1 });

    res.json(registrations);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Approve registration
export const approveRegistration = async (req: AuthRequest, res: Response) => {
  try {
    const { registrationId } = req.params;
    
    const registration = await Registration.findByIdAndUpdate(
      registrationId,
      { 
        registrationStatus: "approved",
        approvedAt: new Date()
      },
      { new: true }
    ).populate('event', 'title');

    if (!registration) {
      return res.status(404).json({ message: "Registration not found" });
    }

    // Create notification for student
    await Notification.create({
      studentEmail: registration.formData.email,
      title: "Registration Approved",
      message: `Your registration for ${(registration.event as any).title} has been approved.`,
      type: "registration_approved",
      eventId: (registration.event as any)._id
    });

    res.json({ message: "Registration approved", registration });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Reject registration
export const rejectRegistration = async (req: AuthRequest, res: Response) => {
  try {
    const { registrationId } = req.params;
    
    const registration = await Registration.findByIdAndUpdate(
      registrationId,
      { registrationStatus: "rejected" },
      { new: true }
    ).populate('event', 'title');

    if (!registration) {
      return res.status(404).json({ message: "Registration not found" });
    }

    // Create notification for student
    await Notification.create({
      studentEmail: registration.formData.email,
      title: "Registration Rejected",
      message: `Your registration for ${(registration.event as any).title} has been rejected.`,
      type: "registration_rejected",
      eventId: (registration.event as any)._id
    });

    res.json({ message: "Registration rejected", registration });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Generate attendance QR code
export const generateAttendanceQR = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.params;
    const token = generateQRToken();
    const event = await Event.findByIdAndUpdate(
      eventId,
      { qrToken: token, qrActive: true },
      { new: true }
    );
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    const qrData = JSON.stringify({ eventId, token });
    res.json({ message: "Attendance QR generated", qrData, token });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Get attendance report
export const getAttendanceReport = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.params;
    
    const registrations = await Registration.find({ 
      event: eventId,
      registrationStatus: "approved"
    });

    const stats = {
      totalApproved: registrations.length,
      present: registrations.filter(r => r.attendance === "present").length,
      absent: registrations.filter(r => r.attendance === "absent").length,
      pending: registrations.filter(r => r.attendance === "pending").length
    };

    res.json({ registrations, stats });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};