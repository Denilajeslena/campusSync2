import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";


export const register = async (req: Request, res: Response) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      department,
      year,
      yearOfStudy,
      registerNumber,
      phoneNumber,
      residencyType,
      hostelName,
      roomNumber,
      wardenName,
      wardenPhoneNumber,
      wardenPhone,
      busNumber,
      busBoardingTime,
      busTime,
      talents,
      fieldOfInterest,
      interests,
      spiritualCommitment
    } = req.body;

    console.log("[AUTH][REGISTER] payload:", {
      firstName,
      lastName,
      email,
      department,
      year: year || yearOfStudy,
      registerNumber,
      phoneNumber
    });

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: "firstName, lastName, email and password are required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const finalWardenPhone = wardenPhone || wardenPhoneNumber || null;
    const finalBusTime = busTime || busBoardingTime || null;
    const finalInterests = fieldOfInterest || interests || [];

    const user = new User({
      name: `${String(firstName).trim()} ${String(lastName).trim()}`.trim(),
      firstName,
      lastName,
      email: normalizedEmail,
      password: hashedPassword,
      role: "student",
      status: "pending",
      department: department || null,
      year: year || yearOfStudy || null,
      registerNumber: registerNumber?.toUpperCase() || null,
      phoneNumber: phoneNumber || null,
      yearOfStudy: yearOfStudy || year || null,
      residencyType: residencyType || undefined,
      hostelName: hostelName || null,
      roomNumber: roomNumber || null,
      wardenName: wardenName || null,
      wardenPhone: finalWardenPhone,
      busNumber: busNumber || null,
      busTime: finalBusTime,
      talents: talents || [],
      fieldOfInterest: finalInterests,
      spiritualCommitment: spiritualCommitment || null,
      registeredEvents: []
    });

    await user.save();

    return res.status(201).json({
      message: "Registration submitted. Await admin approval."
    });
  } catch (error: any) {
    console.error("[AUTH][REGISTER] failed:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const createTestUsers = async (req: Request, res: Response) => {
  try {
    const Club = require("../models/Club").default;
    const hashedPassword = await bcrypt.hash('123', 12);
    
    await User.deleteMany({ email: { $in: ['admin@test.com', 'nature@demo.com', 'student@test.com'] } });
    
    // Get the nature club for club admin
    const natureClub = await Club.findOne({ slug: 'nature-club' });
    
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@test.com',
        password: hashedPassword,
        role: 'super_admin',
        status: 'approved'
      },
      {
        name: 'Club Admin',
        email: 'nature@demo.com',
        password: hashedPassword,
        role: 'club_admin',
        status: 'approved',
        club: natureClub?._id,
        clubSlug: 'nature-club'
      },
      {
        name: 'Student User',
        email: 'student@test.com',
        password: hashedPassword,
        role: 'user'
      }
    ]);
    
    res.json({ 
      message: 'Test users created', 
      users: users.map(u => ({ 
        email: u.email, 
        role: u.role,
        password: '123'
      })) 
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password, deviceId } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    console.log("[AUTH][LOGIN] attempt:", { email: normalizedEmail, hasDeviceId: !!deviceId });

    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    console.log(`[AUTH][LOGIN] User lookup result: ${user ? "FOUND" : "NOT_FOUND"}`);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    console.log("[LOGIN] role:", user.role, "status:", user.status);

    if (user.role === "student") {
      if (user.status === "pending") {
        return res.status(403).json({ message: "Waiting for admin approval" });
      }

      if (user.status === "rejected") {
        return res.status(403).json({ message: "Registration rejected" });
      }
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if ((user.role === "student" || user.role === "user") && deviceId) {
      if (!user.deviceId) {
        user.deviceId = deviceId;
        await user.save();
      } else if (user.deviceId !== deviceId) {
        return res.status(403).json({
          message: "This account is already logged in on another device."
        });
      }
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        club: user.club,
        clubSlug: user.clubSlug
      }
    });
  } catch (error) {
    console.error("[AUTH][LOGIN] Login failed:", error);
    return res.status(500).json({ message: "Login failed" });
  }
};
