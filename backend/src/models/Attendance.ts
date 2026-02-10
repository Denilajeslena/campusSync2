import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    required: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  scanTime: {
    type: Date,
    default: Date.now
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "QRSession",
    required: true
  }
});

// Prevent duplicate attendance for same event
attendanceSchema.index({ eventId: 1, studentId: 1 }, { unique: true });

export default mongoose.model("Attendance", attendanceSchema);