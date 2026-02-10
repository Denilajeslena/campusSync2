import mongoose from "mongoose";

const clubSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    category: { type: String, required: true },
    description: { type: String },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],
    isActive: { type: Boolean, default: true },
    maxStudents: { type: Number, default: 0 },
    currentStudents: { type: Number, default: 0 },
    capacityApproved: { type: Boolean, default: false }
  },
  { timestamps: true }
);

// Auto-generate slug from name
clubSchema.pre("save", function (next) {
  if (this.isModified("name")) {
    this.slug = this.name.toLowerCase().replace(/\s+/g, "-");
  }
  next();
});

export default mongoose.model("Club", clubSchema);
