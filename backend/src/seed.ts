import mongoose from "mongoose";
import Event from "./models/Event";
import User from "./models/User";
import Club from "./models/Club";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.DATABASE_URL;
    if (!mongoUri) {
      throw new Error("MONGO_URI or DATABASE_URL environment variable is not defined");
    }

    mongoose.set("strictQuery", false);
    const conn = await mongoose.connect(mongoUri);

    console.log(`✅ Connected to MongoDB Atlas: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);

    await Event.deleteMany({});
    await User.deleteMany({});
    await Club.deleteMany({});

    const clubs = await Club.insertMany([
      {
        name: "Nature Club",
        slug: "nature",
        category: "Environment",
        description: "Environmental awareness and sustainability"
      },
      {
        name: "Music Club",
        slug: "music",
        category: "Arts",
        description: "Musical talents and performances"
      },
      {
        name: "Rotaract Club",
        slug: "rotaract",
        category: "Service",
        description: "Community service and leadership"
      },
      {
        name: "NSS Club",
        slug: "nss",
        category: "Service",
        description: "National Service Scheme activities"
      },
      {
        name: "Kala Club",
        slug: "kala",
        category: "Arts",
        description: "Cultural and artistic activities"
      },
      {
        name: "Photography Club",
        slug: "photography",
        category: "Arts",
        description: "Visual storytelling and photography"
      }
    ]);

    const hashedPassword = await bcrypt.hash("password", 12);

    const users = await User.insertMany([
      {
        name: "Nature Club Admin",
        email: "nature@demo.com",
        password: hashedPassword,
        role: "club_admin",
        status: "approved",
        club: clubs[0]._id,
        clubSlug: "nature"
      },
      {
        name: "Music Club Admin",
        email: "music@karunya.edu.in",
        password: hashedPassword,
        role: "club_admin",
        status: "approved",
        club: clubs[1]._id,
        clubSlug: "music"
      },
      {
        name: "Rotaract Club Admin",
        email: "rotaract@karunya.edu.in",
        password: hashedPassword,
        role: "club_admin",
        status: "approved",
        club: clubs[2]._id,
        clubSlug: "rotaract"
      },
      {
        name: "NSS Club Admin",
        email: "nss@karunya.edu.in",
        password: hashedPassword,
        role: "club_admin",
        status: "approved",
        club: clubs[3]._id,
        clubSlug: "nss"
      },
      {
        name: "Kala Club Admin",
        email: "kala@karunya.edu.in",
        password: hashedPassword,
        role: "club_admin",
        status: "approved",
        club: clubs[4]._id,
        clubSlug: "kala"
      },
      {
        name: "Photography Club Admin",
        email: "photography@karunya.edu.in",
        password: hashedPassword,
        role: "club_admin",
        status: "approved",
        club: clubs[5]._id,
        clubSlug: "photography"
      },
      {
        name: "Test Student",
        email: "student@karunya.edu.in",
        password: hashedPassword,
        role: "user"
      },
      {
        name: "Super Admin",
        email: "admin@karunya.edu.in",
        password: hashedPassword,
        role: "super_admin",
        status: "approved"
      }
    ]);

    const events = await Event.insertMany([
      {
        title: "Tree Plantation Drive",
        description: "Campus tree plantation initiative",
        date: new Date("2025-03-10"),
        startTime: "09:00",
        endTime: "12:00",
        venue: "Main Gate",
        location: "Main Gate",
        capacity: 150,
        status: "approved",
        createdBy: users[0]._id,
        club: clubs[0]._id,
        clubId: clubs[0]._id,
        eventCode: `EVT-${Date.now()}-NATURE1`
      },
      {
        title: "Music Concert",
        description: "Annual music concert",
        date: new Date("2025-02-15"),
        startTime: "18:00",
        endTime: "21:00",
        venue: "Auditorium",
        location: "Auditorium",
        capacity: 200,
        status: "approved",
        createdBy: users[1]._id,
        club: clubs[1]._id,
        clubId: clubs[1]._id,
        eventCode: `EVT-${Date.now()}-MUSIC1`
      }
    ]);

    console.log("✅ Database seeded successfully!");
    console.log("📊 Created:");
    console.log(`   - ${clubs.length} clubs`);
    console.log(`   - ${users.length} users`);
    console.log(`   - ${events.length} events`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seedData();