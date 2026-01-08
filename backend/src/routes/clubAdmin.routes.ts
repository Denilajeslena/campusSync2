import { Router } from "express";
import { auth } from "../middleware/auth";
import { isClubAdmin } from "../middleware/clubRole";
import { createEvent } from "../controllers/clubAdmin.controller";

const router = Router();

// Club admin only
router.post("/clubs/:clubId/events", auth, isClubAdmin, createEvent);

export default router;
