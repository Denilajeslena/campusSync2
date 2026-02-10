import express from 'express';
import Event from '../models/Event';
import Student from '../models/Student';

const router = express.Router();

// Student dashboard: show only events from registered clubs
router.get('/dashboard', async (req, res) => {
  try {
    // Assume studentId is provided via auth/session (for demo, use query)
    const studentId = req.query.studentId;
    const student = await Student.findOne({ studentId });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    const events = await Event.find({ club: { $in: student.clubs }, approval_status: 'Approved' });
    res.json({ events });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch dashboard events' });
  }
});

export default router;
