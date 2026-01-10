import mongoose, { Schema, Document } from "mongoose";

export interface IRegistration extends Document {
  student: mongoose.Types.ObjectId;
  event: mongoose.Types.ObjectId;
  status: "pending" | "approved" | "rejected";
  attendance: "pending" | "present" | "absent";
  qrCode?: string;
}

const RegistrationSchema = new Schema<IRegistration>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    attendance: {
      type: String,
      enum: ["pending", "present", "absent"],
      default: "pending",
    },
    qrCode: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// prevent duplicate registration
RegistrationSchema.index({ student: 1, event: 1 }, { unique: true });

export default mongoose.model<IRegistration>(
  "Registration",
  RegistrationSchema
);
