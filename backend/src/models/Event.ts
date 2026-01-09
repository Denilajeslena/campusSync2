import { Schema, model, Types } from "mongoose";

const EventSchema = new Schema({
  clubId: { type: Types.ObjectId, ref: "Club" },
  title: String,
  description: String,
  date: Date,
  venue: String,
  capacity: Number,
  status: {
    type: String,
    enum: ["draft", "pending", "approved", "rejected", "completed"],
    default: "draft"
  }
});

export default model("Event", EventSchema);
