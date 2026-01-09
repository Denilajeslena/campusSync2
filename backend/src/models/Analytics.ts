import { Schema, model, Types } from "mongoose";

const AnalyticsSchema = new Schema(
  {
    eventId: {
      type: Types.ObjectId,
      ref: "Event",
      required: true,
      unique: true
    },
    totalRegistrations: {
      type: Number,
      default: 0
    },
    totalAttendance: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

export default model("Analytics", AnalyticsSchema);
