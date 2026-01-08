import { Schema, model, Types } from "mongoose";

const RegistrationSchema = new Schema(
  {
    userId: {
      type: Types.ObjectId,
      ref: "User",
      required: true
    },
    eventId: {
      type: Types.ObjectId,
      ref: "Event",
      required: true
    }
  },
  { timestamps: true }
);

// Prevent duplicate registrations
RegistrationSchema.index({ userId: 1, eventId: 1 }, { unique: true });

export default model("Registration", RegistrationSchema);
