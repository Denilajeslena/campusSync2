import { Schema, model, Types } from "mongoose";

const AttendanceSchema = new Schema(
  {
    eventId: {
      type: Types.ObjectId,
      ref: "Event",
      required: true
    },
    userId: {
      type: Types.ObjectId,
      ref: "User",
      required: true
    },
    scannedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Prevent duplicate attendance
AttendanceSchema.index({ eventId: 1, userId: 1 }, { unique: true });

export default model("Attendance", AttendanceSchema);
