import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.DATABASE_URL;

    if (!mongoUri) {
      throw new Error("MONGO_URI or DATABASE_URL environment variable is not defined");
    }

    mongoose.set('strictQuery', false);
    
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    console.log(`💾 Database: ${conn.connection.name}`);
    
  } catch (err: any) {
    console.error(`❌ MongoDB connection failed: ${err.message}`);
    throw err; // Re-throw to stop server startup
  }
};

export default connectDB;