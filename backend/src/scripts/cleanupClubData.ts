import mongoose from "mongoose";
import Event from "../models/Event";
import Registration from "../models/Registration";
import Club from "../models/Club";
import dotenv from "dotenv";

dotenv.config();

const cleanupClubData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);
    console.log("✅ Connected to MongoDB");

    const clubsToClean = await Club.find({
      slug: { $in: ["photography", "kala", "nss"] }
    });

    const clubIdsToClean = clubsToClean.map(club => club._id);
    console.log(`\n🎯 Found ${clubsToClean.length} clubs to clean:`);
    clubsToClean.forEach(club => console.log(`   - ${club.name} (${club.slug})`));

    const eventsDeleted = await Event.deleteMany({
      club: { $in: clubIdsToClean }
    });
    console.log(`\n🗑️  Deleted ${eventsDeleted.deletedCount} events`);

    const registrationsDeleted = await Registration.deleteMany({
      club: { $in: clubIdsToClean }
    });
    console.log(`🗑️  Deleted ${registrationsDeleted.deletedCount} registrations`);

    console.log("\n✅ Cleanup completed!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Cleanup failed:", error);
    process.exit(1);
  }
};

cleanupClubData();
