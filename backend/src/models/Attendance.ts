import mongoose, { Document, Schema } from "mongoose";

export interface IAttendance extends Document {
  userId: mongoose.Types.ObjectId;
  eventId: mongoose.Types.ObjectId;
}

const AttendanceSchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  eventId: {
    type: Schema.Types.ObjectId,
    ref: "Event",
    required: true
  }
}, {
  timestamps: true
});

AttendanceSchema.index({ userId: 1, eventId: 1 }, { unique: true });

export default mongoose.model<IAttendance>("Attendance", AttendanceSchema);