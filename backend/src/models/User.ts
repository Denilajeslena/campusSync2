import { Schema, model } from "mongoose";

const UserSchema = new Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  globalRole: {
    type: String,
    enum: ["student", "admin"],
    default: "student"
  }
});

export default model("User", UserSchema);
