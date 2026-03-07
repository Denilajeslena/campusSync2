import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";
import Club from "../models/Club";


export const register = async (req: Request, res: Response) => {
  console.log("SIGNUP API HIT");

  try {
    const { 
      name, 
      email, 
      password, 
      clubId,
      // Ministry registration fields
      firstName,
      lastName,
      registerNumber,
      phoneNumber,
      yearOfStudy,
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

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Check club exists
    const club = await Club.findById(clubId);

    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }

    console.log("Current:", club.currentStudents);
    console.log("Max:", club.maxStudents);
    console.log("Approved:", club.capacityApproved);

    // Capacity must be approved first
    if (!club.capacityApproved) {
      return res.status(400).json({ message: "Club capacity not approved yet" });
    }

    // maxStudents must be greater than 0
    if (club.maxStudents <= 0) {
      return res.status(400).json({ message: "Club capacity not set properly" });
    }

    // Now check if full
    if (club.currentStudents >= club.maxStudents) {
      return res.status(400).json({
        message: "Club is full. Please choose another club."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Use wardenPhone or wardenPhoneNumber (support both)
    const finalWardenPhone = wardenPhone || wardenPhoneNumber || null;
    // Use busTime or busBoardingTime (support both)
    const finalBusTime = busTime || busBoardingTime || null;
    // Use fieldOfInterest or interests (support both)
    const finalInterests = fieldOfInterest || interests || [];

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: "user",
      club: club._id,
      clubSlug: club.slug,
      registeredEvents: [],
      // Ministry registration fields
      firstName,
      lastName,
      registerNumber: registerNumber?.toUpperCase() || null,
      phoneNumber,
      yearOfStudy,
      residencyType,
      hostelName,
      roomNumber,
      wardenName,
      wardenPhone: finalWardenPhone,
      busNumber,
      busTime: finalBusTime,
      talents: talents || [],
      fieldOfInterest: finalInterests,
      spiritualCommitment
    });

    await user.save();
    club.currentStudents += 1;
    await club.save();

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "your_jwt_secret_key_here",
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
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
        role: 'super_admin'
      },
      {
        name: 'Club Admin',
        email: 'nature@demo.com',
        password: hashedPassword,
        role: 'club_admin',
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

    if (!deviceId) {
      return res.status(400).json({ message: "Device ID required" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

   // 🔐 DEVICE BINDING → ONLY FOR STUDENTS
if (user.role === "user") {

  if (!user.deviceId) {
    // First login → bind device
    user.deviceId = deviceId;
    await user.save();
  } 
  else if (user.deviceId !== deviceId) {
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
        club: user.club,
        clubSlug: user.clubSlug
      }
    });

  } catch (error) {
    return res.status(500).json({ message: "Login failed" });
  }
};
