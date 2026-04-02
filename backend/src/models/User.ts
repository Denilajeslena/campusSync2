import mongoose, { Document, Schema } from "mongoose";

export interface IUser extends Document {
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  password: string;
  role: "student" | "user" | "club_admin" | "super_admin";
  status?: "pending" | "approved" | "rejected";
  approvedAt?: Date | null;
  rejectedAt?: Date | null;
  department?: string;
  year?: string;
  club?: mongoose.Types.ObjectId;
  clubSlug?: string;
  registeredEvents?: mongoose.Types.ObjectId[];
  deviceId?: string;
  // Ministry Registration Fields
  registerNumber?: string;
  phoneNumber?: string;
  yearOfStudy?: string;
  residencyType?: "hosteler" | "day_scholar";
  hostelName?: string;
  roomNumber?: string;
  wardenName?: string;
  wardenPhone?: string;
  busNumber?: string;
  busTime?: string;
  talents?: string[];
  fieldOfInterest?: string[];
  spiritualCommitment?: string;
}


const UserSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  firstName: {
    type: String,
    trim: true,
    default: null
  },
  lastName: {
    type: String,
    trim: true,
    default: null
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    select: false
  },
  role: {
    type: String,
    enum: ["student", "user", "club_admin", "super_admin"],
    required: true,
    default: "student"
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },
  approvedAt: {
    type: Date,
    default: null
  },
  rejectedAt: {
    type: Date,
    default: null
  },
  department: {
    type: String,
    default: null
  },
  year: {
    type: String,
    default: null
  },
  club: {
    type: Schema.Types.ObjectId,
    ref: "Club",
    required: function (this: any) { return this.role === "club_admin"; },
  },
  clubSlug: {
    type: String,
    required: function (this: any) { return this.role === "club_admin"; },
  },
  registeredEvents: [
    { type: Schema.Types.ObjectId, ref: "Event" }
  ],
  deviceId: {
    type: String,
    default: null
  },
  // Ministry Registration Fields
  registerNumber: {
    type: String,
    uppercase: true,
    default: null
  },
  phoneNumber: {
    type: String,
    default: null
  },
  yearOfStudy: {
    type: String,
    default: null
  },
  residencyType: {
    type: String,
    enum: ["hosteler", "day_scholar"],
    default: undefined
  },
  hostelName: {
    type: String,
    default: null
  },
  roomNumber: {
    type: String,
    default: null
  },
  wardenName: {
    type: String,
    default: null
  },
  wardenPhone: {
    type: String,
    default: null
  },
  busNumber: {
    type: String,
    default: null
  },
  busTime: {
    type: String,
    default: null
  },
  talents: [
    {
      type: String
    }
  ],
  fieldOfInterest: [
    {
      type: String
    }
  ],
  spiritualCommitment: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

export default mongoose.model<IUser>("User", UserSchema, "users");