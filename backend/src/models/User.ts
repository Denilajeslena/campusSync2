import mongoose, { Document, Schema } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: "user" | "club_admin" | "super_admin";
  club?: mongoose.Types.ObjectId;
  clubSlug?: string;
  registeredEvents?: mongoose.Types.ObjectId[];
  deviceId?: string;   // 👈 ADD THIS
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
    required: true,
    select: false
  },
  role: {
    type: String,
    enum: ["user", "club_admin", "super_admin"],
    required: true,
    default: "user"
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
  }
}, {
  timestamps: true
});

export default mongoose.model<IUser>("User", UserSchema, "users");