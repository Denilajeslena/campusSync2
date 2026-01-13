import { Router } from "express";
import Event from "../models/Event";

const router = Router();

// Get event details (public)
router.get("/:eventId", async (req, res) => {
  try {
    console.log('🔍 Looking for event with ID:', req.params.eventId);
    
    // Check if eventId is a valid MongoDB ObjectId
    if (!req.params.eventId.match(/^[0-9a-fA-F]{24}$/)) {
      console.log('❌ Invalid ObjectId format:', req.params.eventId);
      return res.status(400).json({ message: "Invalid event ID format" });
    }
    
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      console.log('❌ Event not found:', req.params.eventId);
      return res.status(404).json({ message: "Event not found" });
    }
    
    console.log('✅ Event found:', event.name);
    res.json(event);
  } catch (error: any) {
    console.error('❌ Event fetch error:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;