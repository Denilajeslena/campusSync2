import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User";

export interface AuthRequest extends Request {
  user?: any;
}

export const auth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "No token" });

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your_jwt_secret_key_here"
    ) as { id: string; role: string; club?: string };

    const user = await User.findById(decoded.id).select("-password").populate('club');
    if (!user) return res.status(401).json({ message: "User not found" });

    req.user = user;
    next();
  } catch (error: any) {
    res.status(401).json({ message: "Invalid token" });
  }
};
