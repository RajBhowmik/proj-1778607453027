import { Router } from "express";
import prisma from "../config/db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

// List user's grip profiles
router.get("/", async (req, res) => {
  try {
    const profiles = await prisma.gripProfile.findMany({
      where: { userId: req.user.id },
      include: { robot: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json(profiles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create grip profile
router.post("/", async (req, res) => {
  try {
    const { robotId, name, gripForce, gripSpeed, fingerSpread, adaptiveMode, objectType } = req.body;
    if (!robotId || !name || gripForce === undefined || gripSpeed === undefined || fingerSpread === undefined) {
      return res.status(400).json({ error: "robotId, name, gripForce, gripSpeed, and fingerSpread are required" });
    }
    // Verify robot belongs to user
    const robot = await prisma.robot.findFirst({
      where: { id: robotId, userId: req.user.id },
    });
    if (!robot) {
      return res.status(404).json({ error: "Robot not found" });
    }
    const profile = await prisma.gripProfile.create({
      data: {
        robotId,
        userId: req.user.id,
        name,
        gripForce: parseFloat(gripForce),
        gripSpeed: parseFloat(gripSpeed),
        fingerSpread: parseFloat(fingerSpread),
        adaptiveMode: adaptiveMode !== undefined ? adaptiveMode : true,
        objectType: objectType || null,
      },
    });
    res.status(201).json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single grip profile (user-scoped)
router.get("/:id", async (req, res) => {
  try {
    const profile = await prisma.gripProfile.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { robot: { select: { id: true, name: true } } },
    });
    if (!profile) {
      return res.status(404).json({ error: "Grip profile not found" });
    }
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update grip profile (user-scoped)
router.put("/:id", async (req, res) => {
  try {
    const { name, gripForce, gripSpeed, fingerSpread, adaptiveMode, objectType } = req.body;
    const existing = await prisma.gripProfile.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Grip profile not found" });
    }
    const profile = await prisma.gripProfile.update({
      where: { id: req.params.id },
      data: {
        name: name !== undefined ? name : existing.name,
        gripForce: gripForce !== undefined ? parseFloat(gripForce) : existing.gripForce,
        gripSpeed: gripSpeed !== undefined ? parseFloat(gripSpeed) : existing.gripSpeed,
        fingerSpread: fingerSpread !== undefined ? parseFloat(fingerSpread) : existing.fingerSpread,
        adaptiveMode: adaptiveMode !== undefined ? adaptiveMode : existing.adaptiveMode,
        objectType: objectType !== undefined ? objectType : existing.objectType,
      },
    });
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete grip profile (user-scoped)
router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.gripProfile.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Grip profile not found" });
    }
    await prisma.gripProfile.delete({ where: { id: req.params.id, userId: req.user.id } });
    res.json({ message: "Grip profile deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;