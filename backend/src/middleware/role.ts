import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth";

export const requireRole = (role: string | string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const allowedRoles = Array.isArray(role) ? role : [role];

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: `Access denied. ${allowedRoles.join(" or ")} role required.` });
    }

    next();
  };
};