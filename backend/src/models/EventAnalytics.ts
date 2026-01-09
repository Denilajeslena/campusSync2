import { Schema, model, Types } from "mongoose";

const EventAnalyticsSchema = new Schema({
  eventId: { type: Types.ObjectId, ref: "Event" },
  totalRegistrations: { type: Number, default: 0 },
  totalAttendance: { type: Number, default: 0 }
});

export default model("EventAnalytics", EventAnalyticsSchema);
