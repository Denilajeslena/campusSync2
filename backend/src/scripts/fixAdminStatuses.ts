import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User";

dotenv.config();

async function fixAdminStatuses() {
  const mongoUri = process.env.MONGO_URI || process.env.DATABASE_URL;
  if (!mongoUri) {
    throw new Error("MONGO_URI or DATABASE_URL environment variable is not defined");
  }

  await mongoose.connect(mongoUri);

  const result = await User.updateMany(
    { role: { $in: ["admin", "club_admin", "super_admin"] } },
    { $set: { status: "approved", rejectedAt: null } }
  );

  console.log("[FIX_ADMIN_STATUS] matched:", result.matchedCount, "modified:", result.modifiedCount);

  await mongoose.disconnect();
}

fixAdminStatuses()
  .then(() => {
    process.exit(0);
  })
  .catch(async (err) => {
    console.error("[FIX_ADMIN_STATUS] failed:", err);
    try {
      await mongoose.disconnect();
    } catch {
      // Ignore disconnect failures on script exit.
    }
    process.exit(1);
  });
