import mongoose from "mongoose";
import dotenv from "dotenv";
import Event from "./src/models/Event";
import Club from "./src/models/Club";
import User from "./src/models/User";

dotenv.config();

const seedMusicEvents = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);
    console.log("✅ Connected to MongoDB");

    const musicClub = await Club.findOne({ slug: "music" });
    if (!musicClub) {
      console.error("❌ Music Club not found");
      process.exit(1);
    }

    const clubAdmin = await User.findOne({ role: "club_admin", club: musicClub._id });
    if (!clubAdmin) {
      console.error("❌ Music Club admin not found");
      process.exit(1);
    }

    const dummyEvents = [
      {
        title: "Worship Night",
        description: "Evening of praise and worship led by Music Club",
        venue: "Bethesda Auditorium",
        capacity: 200,
        maxParticipants: 200,
        date: new Date("2025-02-20T18:00:00"),
        startTime: "18:00",
        endTime: "20:00",
        club: musicClub._id,
        clubId: musicClub._id,
        createdBy: clubAdmin._id,
        status: "approved",
        eventCode: `EVT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
      },
      {
        title: "Acoustic Worship Session",
        description: "Calm acoustic worship and reflection",
        venue: "Chapel Hall",
        capacity: 100,
        maxParticipants: 100,
        date: new Date("2025-02-25T17:00:00"),
        startTime: "17:00",
        endTime: "19:00",
        club: musicClub._id,
        clubId: musicClub._id,
        createdBy: clubAdmin._id,
        status: "approved",
        eventCode: `EVT-${Date.now() + 1}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
      },
      {
        title: "Praise & Prayer Evening",
        description: "Community prayer and worship gathering",
        venue: "Main Prayer Hall",
        capacity: 150,
        maxParticipants: 150,
        date: new Date("2025-03-05T18:30:00"),
        startTime: "18:30",
        endTime: "20:30",
        club: musicClub._id,
        clubId: musicClub._id,
        createdBy: clubAdmin._id,
        status: "pending",
        eventCode: `EVT-${Date.now() + 2}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
      },
      {
        title: "Gospel Music Practice",
        description: "Practice session for upcoming gospel performance",
        venue: "Music Room",
        capacity: 50,
        maxParticipants: 50,
        date: new Date("2025-03-10T16:00:00"),
        startTime: "16:00",
        endTime: "18:00",
        club: musicClub._id,
        clubId: musicClub._id,
        createdBy: clubAdmin._id,
        status: "approved",
        eventCode: `EVT-${Date.now() + 3}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
      }
    ];

    await Event.deleteMany({ club: musicClub._id });
    console.log("🗑️  Cleared existing Music Club events");

    await Event.insertMany(dummyEvents);
    console.log("✅ Added 4 dummy events for Music Club");

    console.log("\n📊 Event Summary:");
    console.log("- Approved events (visible to students): 3");
    console.log("- Pending events (visible to club admin only): 1");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed error:", error);
    process.exit(1);
  }
};

seedMusicEvents();
