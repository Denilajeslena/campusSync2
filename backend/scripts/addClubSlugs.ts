import mongoose from "mongoose";
import slugify from "slugify";
import Club from "./src/models/Club";

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/campussync";

async function main() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");

  const clubs = await Club.find({ $or: [{ slug: { $exists: false } }, { slug: null }, { slug: "" }] });
  console.log(`Found ${clubs.length} clubs missing slug.`);

  for (const club of clubs) {
    if (club.name) {
      club.slug = slugify(club.name, { lower: true, strict: true });
      await club.save();
      console.log(`Updated club: ${club.name} -> ${club.slug}`);
    }
  }

  console.log("Done.");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
