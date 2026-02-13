import { Schema, model, Document } from "mongoose";

export interface IRegistration extends Document {
  event: Schema.Types.ObjectId;
  club?: Schema.Types.ObjectId;
  registrationStatus: "pending" | "approved" | "rejected";
  attendance: "pending" | "present" | "absent";
  formData: {
    name: string;
    department: string;
    year: string;
    email: string;
    phone: string;
    registerNumber?: string;
  };
  submittedAt: Date;
  approvedAt?: Date;
  attendanceMarkedAt?: Date;
  updatedAt: Date;
}

const RegistrationSchema = new Schema({
  event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
  club: { type: Schema.Types.ObjectId, ref: "Club" },
  registrationStatus: { 
    type: String, 
    enum: ["pending", "approved", "rejected"], 
    default: "pending" 
  },
  attendance: { 
    type: String, 
    enum: ["pending", "present", "absent"], 
    default: "pending" 
  },
  formData: {
    name: { type: String, required: true },
    department: { type: String, required: true },
    year: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    registerNumber: { type: String }
  },
  submittedAt: { type: Date, default: Date.now },
  approvedAt: Date,
  attendanceMarkedAt: Date
}, { timestamps: true });

// Unique registration per event per register number
RegistrationSchema.index({ event: 1, "formData.registerNumber": 1 }, { unique: true, sparse: true });
RegistrationSchema.index({ event: 1, "formData.email": 1 }, { unique: true, sparse: true });

export default model<IRegistration>("Registration", RegistrationSchema);