import { Router } from "express";
import prisma from "../config/db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

// List user's robots
router.get("/", async (req, res) => {
  try {
    const robots = await prisma.robot.findMany({
      where: { userId: req.user.id },
      include: { _count: { select: { sensors: true, gripProfiles: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json(robots);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create robot
router.post("/", async (req, res) => {
  try {
    const { name, type, industry, ipAddress, firmwareVersion } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Name is required" });
    }
    const robot = await prisma.robot.create({
      data: {
        name,
        type: type || "arm",
        industry: industry || "logistics",
        ipAddress: ipAddress || null,
        firmwareVersion: firmwareVersion || null,
        userId: req.user.id,
      },
    });
    res.status(201).json(robot);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single robot (user-scoped)
router.get("/:id", async (req, res) => {
  try {
    const robot = await prisma.robot.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        sensors: true,
        gripProfiles: true,
        fleetAssignments: { include: { fleet: true } },
      },
    });
    if (!robot) {
      return res.status(404).json({ error: "Robot not found" });
    }
    res.json(robot);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update robot (user-scoped)
router.put("/:id", async (req, res) => {
  try {
    const { name, type, status, industry, ipAddress, firmwareVersion } = req.body;
    const existing = await prisma.robot.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Robot not found" });
    }
    const robot = await prisma.robot.update({
      where: { id: req.params.id },
      data: {
        name: name !== undefined ? name : existing.name,
        type: type !== undefined ? type : existing.type,
        status: status !== undefined ? status : existing.status,
        industry: industry !== undefined ? industry : existing.industry,
        ipAddress: ipAddress !== undefined ? ipAddress : existing.ipAddress,
        firmwareVersion: firmwareVersion !== undefined ? firmwareVersion : existing.firmwareVersion,
        lastPing: new Date(),
      },
    });
    res.json(robot);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete robot (user-scoped)
router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.robot.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Robot not found" });
    }
    await prisma.robot.delete({ where: { id: req.params.id, userId: req.user.id } });
    res.json({ message: "Robot deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;