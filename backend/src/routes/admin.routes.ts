import { Router } from "express";
import { auth } from "../middleware/auth";
import { isAdmin } from "../middleware/role";
import { approveEvent, rejectEvent, getPlatformAnalytics } from "../controllers/admin.controller";

const router = Router();

router.patch("/events/:eventId/approve", auth, isAdmin, approveEvent);
router.patch("/events/:eventId/reject", auth, isAdmin, rejectEvent);
router.get("/analytics", auth, isAdmin, getPlatformAnalytics);

export default router;
