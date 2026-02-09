import { Response } from "express";
import { generateQRToken } from "../lib/qrToken";
import Event from "../models/Event";
import { AuthRequest } from "../middleware/auth";
import QRCode from "qrcode";

export const generateAttendanceQR = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.params;
    const user = req.user;

    if (!user || user.role !== "club_admin") {
      return res.status(403).json({ message: "Only club admins can generate attendance QR codes." });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (event.createdBy?.toString() !== user._id.toString()) {
      return res.status(403).json({ message: "You do not have permission to generate QR for this event." });
    }

    const token = generateQRToken();
    event.qrToken = token;
    event.qrActive = true;
    await event.save();

    const qrPayload = { eventId, token };
    const qrData = await QRCode.toDataURL(JSON.stringify(qrPayload));

    return res.json({ qrCode: qrData });
  } catch (error: any) {
    return res.status(500).json({ message: error.message || "Failed to generate attendance QR code." });
  }
};