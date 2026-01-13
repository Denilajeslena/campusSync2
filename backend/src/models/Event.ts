import { Schema, model, Types, Document } from "mongoose";

export interface IEvent extends Document {
  name: string;
  date: Date;
  clubId: string;
  // ...other event fields
  qrToken?: string | null;
  qrActive?: boolean;
}

const eventSchema = new Schema(
  {
    name: { type: String, required: true },
    date: { type: Date, required: true },
    clubId: { type: String, required: true },
    // ...other event fields
    qrToken: { type: String, default: null },
    qrActive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default model<IEvent>("Event", eventSchema);