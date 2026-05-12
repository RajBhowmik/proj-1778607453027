import { Router } from "express";
import prisma from "../config/db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

// List user's fleets
router.get("/", async (req, res) => {
  try {
    const fleets = await prisma.fleet.findMany({
      where: { userId: req.user.id },
      include: {
        _count: { select: { assignments: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(fleets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create fleet
router.post("/", async (req, res) => {
  try {
    const { name, description, syncMode } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Name is required" });
    }
    const fleet = await prisma.fleet.create({
      data: {
        name,
        description: description || null,
        syncMode: syncMode || "manual",
        userId: req.user.id,
      },
    });
    res.status(201).json(fleet);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single fleet with assignments (user-scoped)
router.get("/:id", async (req, res) => {
  try {
    const fleet = await prisma.fleet.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        assignments: {
          include: {
            robot: { select: { id: true, name: true, type: true, status: true } },
          },
        },
      },
    });
    if (!fleet) {
      return res.status(404).json({ error: "Fleet not found" });
    }
    res.json(fleet);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update fleet (user-scoped)
router.put("/:id", async (req, res) => {
  try {
    const { name, description, syncMode } = req.body;
    const existing = await prisma.fleet.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Fleet not found" });
    }
    const fleet = await prisma.fleet.update({
      where: { id: req.params.id, userId: req.user.id },
      data: {
        name: name !== undefined ? name : existing.name,
        description: description !== undefined ? description : existing.description,
        syncMode: syncMode !== undefined ? syncMode : existing.syncMode,
      },
    });
    res.json(fleet);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete fleet (user-scoped)
router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.fleet.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Fleet not found" });
    }
    await prisma.fleet.delete({ where: { id: req.params.id, userId: req.user.id } });
    res.json({ message: "Fleet deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Assign robot to fleet
router.post("/:id/assign", async (req, res) => {
  try {
    const { robotId, role } = req.body;
    const fleet = await prisma.fleet.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!fleet) {
      return res.status(404).json({ error: "Fleet not found" });
    }
    if (!robotId) {
      return res.status(400).json({ error: "robotId is required" });
    }
    // Verify robot belongs to user
    const robot = await prisma.robot.findFirst({
      where: { id: robotId, userId: req.user.id },
    });
    if (!robot) {
      return res.status(404).json({ error: "Robot not found" });
    }
    // Check if already assigned
    const existingAssignment = await prisma.fleetAssignment.findUnique({
      where: { fleetId_robotId: { fleetId: fleet.id, robotId } },
    });
    if (existingAssignment) {
      return res.status(409).json({ error: "Robot already assigned to this fleet" });
    }
    const assignment = await prisma.fleetAssignment.create({
      data: {
        fleetId: fleet.id,
        robotId,
        role: role || "worker",
      },
      include: {
        robot: { select: { id: true, name: true, type: true, status: true } },
      },
    });
    res.status(201).json(assignment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Remove robot from fleet
router.delete("/:fleetId/assignments/:assignmentId", async (req, res) => {
  try {
    const fleet = await prisma.fleet.findFirst({
      where: { id: req.params.fleetId, userId: req.user.id },
    });
    if (!fleet) {
      return res.status(404).json({ error: "Fleet not found" });
    }
    const assignment = await prisma.fleetAssignment.findFirst({
      where: { id: req.params.assignmentId, fleetId: fleet.id, userId: req.user.id },
    });
    if (!assignment) {
      return res.status(404).json({ error: "Assignment not found" });
    }
    await prisma.fleetAssignment.delete({ where: { id: assignment.id, userId: req.user.id } });
    res.json({ message: "Assignment removed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Trigger fleet sync
router.post("/:id/sync", async (req, res) => {
  try {
    const fleet = await prisma.fleet.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { assignments: true },
    });
    if (!fleet) {
      return res.status(404).json({ error: "Fleet not found" });
    }
    // Mark all assignments as syncing
    await prisma.fleetAssignment.updateMany({
      where: { fleetId: fleet.id },
      data: { syncStatus: "syncing" },
    });
    // Simulate sync completion after marking
    setTimeout(async () => {
      try {
        await prisma.fleetAssignment.updateMany({
          where: { fleetId: fleet.id },
          data: { syncStatus: "synced" },
        });
      } catch (e) {
        console.error("Sync completion error:", e);
      }
    }, 3000);
    res.json({ message: "Fleet sync initiated", assignmentCount: fleet.assignments.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;