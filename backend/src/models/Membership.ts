import { Schema, model, Types } from "mongoose";

const MembershipSchema = new Schema({
  userId: { type: Types.ObjectId, ref: "User" },
  clubId: { type: Types.ObjectId, ref: "Club" },
  role: {
    type: String,
    enum: ["member", "club_admin"],
    default: "member"
  }
});

export default model("Membership", MembershipSchema);
