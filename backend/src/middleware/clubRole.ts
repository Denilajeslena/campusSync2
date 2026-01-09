import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth";
import Membership from "../models/Membership";

export const isClubAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const { clubId } = req.params;

  const membership = await Membership.findOne({
    userId: req.user.id,
    clubId,
    role: "club_admin"
  });

  if (!membership) {
    return res.status(403).json({ message: "Club admin access required" });
  }

  next();
};
