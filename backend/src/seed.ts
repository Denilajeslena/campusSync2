import mongoose from "mongoose";
import Event from "./models/Event";
import User from "./models/User";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const seedData = async () => {
  try {
    mongoose.set('strictQuery', false);
    const conn = await mongoose.connect(process.env.MONGO_URI as string);
    console.log(`✅ Connected to MongoDB Atlas: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    
    // Clear existing data
    await Event.deleteMany({});
    await User.deleteMany({});
    
    // Create sample users with registeredEvents array
    const hashedPassword = await bcrypt.hash("password", 12);
    
    const users = [
      {
        name: "Test Student",
        email: "student@karunya.edu.in",
        password: hashedPassword,
        role: "student",
        registeredEvents: []
      },
      {
        name: "Club Admin",
        email: "club@karunya.edu.in",
        password: hashedPassword,
        role: "club_admin",
        registeredEvents: []
      },
      {
        name: "Super Admin",
        email: "admin@karunya.edu.in",
        password: hashedPassword,
        role: "super_admin",
        registeredEvents: []
      }
    ];
    
    await User.insertMany(users);
    
    // Get the club admin user ID for events
    const clubAdmin = await User.findOne({ email: "club@karunya.edu.in" });
    
    // Create sample events with registeredStudents array
    const events = [
      {
        title: "Annual Hackathon 2025",
        description: "48 hours of non-stop coding, coffee, and creativity. Build innovative solutions and compete for amazing prizes.",
        date: new Date("2025-04-15T09:00:00"),
        location: "Main Auditorium",
        capacity: 300,
        category: "Competition",
        image: "/api/placeholder/400/300",
        status: "approved",
        createdBy: clubAdmin?._id,
        registeredStudents: []
      },
      {
        title: "Robotics Workshop",
        description: "Learn to build your first autonomous robot with Arduino and sensors.",
        date: new Date("2025-03-20T14:00:00"),
        location: "Lab 304",
        capacity: 50,
        category: "Workshop",
        image: "/api/placeholder/400/300",
        status: "approved",
        createdBy: clubAdmin?._id,
        registeredStudents: []
      },
      {
        title: "AI Seminar",
        description: "Guest lecture on the future of Generative AI and its applications.",
        date: new Date("2025-03-10T11:00:00"),
        location: "Seminar Hall A",
        capacity: 100,
        category: "Seminar",
        image: "/api/placeholder/400/300",
        status: "approved",
        createdBy: clubAdmin?._id,
        registeredStudents: []
      },
      {
        title: "Web Development Bootcamp",
        description: "Learn React, Node.js, and MongoDB in this intensive 3-day bootcamp.",
        date: new Date("2025-04-05T10:00:00"),
        location: "Computer Lab 2",
        capacity: 40,
        category: "Workshop",
        image: "/api/placeholder/400/300",
        status: "approved",
        createdBy: clubAdmin?._id,
        registeredStudents: []
      },
      {
        title: "Spring Concert",
        description: "Live performances by the college band and guest artists.",
        date: new Date("2025-05-01T18:00:00"),
        location: "Open Air Theatre",
        capacity: 1000,
        category: "Social",
        image: "/api/placeholder/400/300",
        status: "approved",
        createdBy: clubAdmin?._id,
        registeredStudents: []
      }
    ];
    
    await Event.insertMany(events);
    
    console.log("✅ Database seeded successfully!");
    console.log("📊 Created:");
    console.log("   - 3 test users (student, club admin, super admin)");
    console.log("   - 5 sample events");
    console.log("🔗 Check your MongoDB Atlas dashboard to see the data");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seedData();