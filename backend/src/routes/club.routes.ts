import express, { Request, Response } from "express";
import Club from "../models/Club";

const router = express.Router();

function slugify(text: string): string {
  return text.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

router.post("/", async (req: Request, res: Response) => {
  try {
    const { name, category, description } = req.body;

    if (!name || !category) {
      return res.status(400).json({ message: "Name and category are required" });
    }

    const slug = slugify(name);

    const existing = await Club.findOne({ $or: [{ name }, { slug }] });
    if (existing) {
      return res.status(409).json({ message: "Club already exists" });
    }

    const club = await Club.create({
      name,
      slug,
      category,
      description
    });

    res.status(201).json(club);
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Club already exists" });
    }
    res.status(500).json({ message: error.message });
  }
});

function formatClub(club: any) {
  return {
    id: club._id,
    name: club.name,
    slug: club.slug,
    category: club.category,
    description: club.description ?? ""
  };
}

router.get("/", async (_req: Request, res: Response) => {
  try {
    const clubs = await Club.find({});
    res.json(clubs.map(formatClub));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});
// Get club capacity details by ID
router.get("/capacity/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const club = await Club.findById(id);

    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }

    res.json({
      maxStudents: club.maxStudents,
      currentStudents: club.currentStudents,
      remaining: club.maxStudents - club.currentStudents,
      capacityApproved: club.capacityApproved
    });

  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});


router.get("/:slug", async (req: Request, res: Response) => {
  const { slug } = req.params;
  try {
    const club = await Club.findOne({ slug }).select("_id name slug category description").lean();
    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }
    res.json(formatClub(club));
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.patch("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const update: any = {};
    if (req.body.name) update.name = req.body.name;
    if (req.body.category) update.category = req.body.category;
    if (req.body.description !== undefined) update.description = req.body.description;
    if (req.body.members) update.members = req.body.members;
    if (req.body.isActive !== undefined) update.isActive = req.body.isActive;
    if (req.body.name) {
      update.slug = slugify(req.body.name);
    }
    const club = await Club.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    );
    if (!club) {
      return res.status(404).json({ message: "Club not found" });
    }
    res.json(club);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/:clubId/join", async (req: Request, res: Response) => {
  try {
    const { clubId } = req.params;
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }
    const club = await Club.findOneAndUpdate(
      { _id: clubId, members: { $ne: userId } },
      { $push: { members: userId } },
      { new: true }
    );
    if (!club) {
      return res.status(409).json({ message: "Already joined or club not found" });
    }
    res.json({ message: "Joined club successfully", club });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;