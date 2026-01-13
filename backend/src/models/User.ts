import mongoose, { Document, Schema } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: "student" | "club_admin" | "admin";
  club?: mongoose.Types.ObjectId;
}

const UserSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ["student", "club_admin", "admin"],
    default: "student"
  },
  club: {
    type: Schema.Types.ObjectId,
    ref: "Club"
  },
  registeredEvents: [
    { type: Schema.Types.ObjectId, ref: "Event" }
  ]
}, {
  timestamps: true
});

export default mongoose.model<IUser>("User", UserSchema);