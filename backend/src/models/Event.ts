import mongoose, { Document, Schema } from "mongoose";

export interface IEvent extends Document {
  title: string;
  description: string;
  date: Date;
  status: "approved" | "pending";
  location: string;
  capacity: number;
  category: string;
  image?: string;
}

const EventSchema: Schema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  capacity: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  image: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: ["approved", "pending"],
    default: "pending"
  },
  registeredStudents: [
    { type: Schema.Types.ObjectId, ref: "User" }
  ]
}, {
  timestamps: true
});

export default mongoose.model<IEvent>("Event", EventSchema);