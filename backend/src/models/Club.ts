import { Schema, model } from "mongoose";

const ClubSchema = new Schema({
  name: String,
  category: String,
  description: String,
  isActive: { type: Boolean, default: true }
});

export default model("Club", ClubSchema);
