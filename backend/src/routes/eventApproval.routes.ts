import express from "express";
import { 
  getPendingEvents, 
  approveEvent, 
  rejectEvent, 
  getPublishedEvents 
} from "../controllers/eventApproval.controller";
import { auth } from "../middleware/auth";

const router = express.Router();

// Super Admin routes
router.get("/pending", auth, getPendingEvents);
router.patch("/:id/approve", auth, approveEvent);
router.patch("/:id/reject", auth, rejectEvent);

// Student routes
router.get("/published", auth, getPublishedEvents);

export default router;
