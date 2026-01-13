import { Schema, model, Document } from "mongoose";

export interface INotification extends Document {
  studentEmail: string;
  title: string;
  message: string;
  type: "registration_approved" | "registration_rejected" | "general";
  isRead: boolean;
  eventId?: Schema.Types.ObjectId;
  createdAt: Date;
}

const NotificationSchema = new Schema({
  studentEmail: { type: String, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { 
    type: String, 
    enum: ["registration_approved", "registration_rejected", "general"],
    required: true 
  },
  isRead: { type: Boolean, default: false },
  eventId: { type: Schema.Types.ObjectId, ref: "Event" },
  createdAt: { type: Date, default: Date.now }
});

export default model<INotification>("Notification", NotificationSchema);