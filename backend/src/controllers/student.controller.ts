import { Request, Response } from "express";
import Event from "../models/Event";
import Registration from "../models/Registration";
import { AuthRequest } from "../middleware/auth";

// PHASE 1: Submit registration form
export const submitRegistration = async (req: Request, res: Response) => {
  try {
    console.log('📝 Registration submission received:', {
      eventId: req.params.eventId,
      body: req.body,
      headers: req.headers
    });
    
    const { eventId } = req.params;
    const { name, department, year, email, phone } = req.body;

    // Check if eventId is a valid MongoDB ObjectId
    if (!eventId.match(/^[0-9a-fA-F]{24}$/)) {
      console.log('❌ Invalid ObjectId format:', eventId);
      return res.status(400).json({ message: "Invalid event ID format" });
    }

    // Validate required fields
    if (!name || !department || !year || !email || !phone) {
      console.log('❌ Missing required fields:', { name, department, year, email, phone });
      return res.status(400).json({ message: "All fields are required" });
    }

    console.log('🔍 Looking for event with ID:', eventId);
    const event = await Event.findById(eventId);
    if (!event) {
      console.log('❌ Event not found:', eventId);
      return res.status(404).json({ message: "Event not found" });
    }

    console.log('✅ Event found:', event.name);
    console.log('💾 Creating registration document...');

    const registration = await Registration.create({
      event: eventId,
      formData: { name, department, year, email, phone },
      registrationStatus: "pending",
      attendance: "pending"
    });

    console.log('✅ Registration created successfully:', registration._id);

    res.status(201).json({
      message: "Registration submitted successfully",
      registrationId: registration._id
    });
  } catch (error: any) {
    console.error('❌ Registration error details:', {
      message: error.message,
      stack: error.stack,
      code: error.code,
      name: error.name
    });
    
    if (error.code === 11000) {
      return res.status(400).json({ message: "Already registered for this event" });
    }
    
    res.status(500).json({ 
      message: "Registration failed",
      error: error.message 
    });
  }
};

// FLOW 2: Scan attendance QR
export const scanAttendanceQR = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId, token } = req.body;
    const studentId = req.user._id;

    // Verify event and QR token
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }
    if (!event.qrActive || event.qrToken !== token) {
      return res.status(400).json({ error: "Invalid or expired QR code" });
    }

    // Find approved registration
    const registration = await Registration.findOne({
      eventId: eventId,
      studentId: studentId,
      registrationStatus: "approved"
    });

    if (!registration) {
      return res.status(403).json({ error: "Registration not approved" });
    }

    if (registration.attendance === "present") {
      return res.status(409).json({ error: "Attendance already marked" });
    }

    // Mark attendance
    registration.attendance = "present";
    await registration.save();

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

// Get registration status by email and eventId
export const getRegistrationStatus = async (req: Request, res: Response) => {
  try {
    const { eventId, email } = req.query;
    
    if (!eventId || !email) {
      return res.status(400).json({ message: "EventId and email are required" });
    }

    const registration = await Registration.findOne({
      event: eventId,
      "formData.email": email
    });

    if (!registration) {
      return res.status(404).json({ message: "Registration not found" });
    }

    res.json(registration);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Get user's registrations
export const getMyRegistrations = async (req: Request, res: Response) => {
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }
    
    console.log('🔍 Fetching registrations for email:', email);
    
    const registrations = await Registration.find({
      "formData.email": email
    }).populate("event", "name date location").sort({ submittedAt: -1 });

    console.log('📊 Found registrations:', registrations.length);
    console.log('📋 Registration details:', registrations.map(r => ({
      id: r._id,
      status: r.registrationStatus,
      event: r.event,
      eventPopulated: !!r.event
    })));

    res.json(registrations);
  } catch (error: any) {
    console.error('❌ Error fetching registrations:', error);
    res.status(500).json({ message: error.message });
  }
};