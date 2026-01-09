import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth";

export const isAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (req.user?.globalRole !== "admin") {
    return res.sendStatus(403);
  }
  next();
};
