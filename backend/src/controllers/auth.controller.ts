import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: "user",
      registeredEvents: []
    });

    await user.save();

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
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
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