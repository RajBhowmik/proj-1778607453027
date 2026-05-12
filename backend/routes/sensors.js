import { Router } from "express";
import prisma from "../config/db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

// List sensors for user's robots
router.get("/", async (req, res) => {
  try {
    const sensors = await prisma.sensor.findMany({
      where: { robot: { userId: req.user.id } },
      include: {
        robot: { select: { id: true, name: true } },
        _count: { select: { readings: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(sensors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create sensor on a user's robot
router.post("/", async (req, res) => {
  try {
    const { robotId, type, name, config } = req.body;
    if (!robotId || !type || !name) {
      return res.status(400).json({ error: "robotId, type, and name are required" });
    }
    // Verify robot belongs to user
    const robot = await prisma.robot.findFirst({
      where: { id: robotId, userId: req.user.id },
    });
    if (!robot) {
      return res.status(404).json({ error: "Robot not found" });
    }
    const sensor = await prisma.sensor.create({
      data: {
        robotId,
        type,
        name,
        config: config || null,
      },
    });
    res.status(201).json(sensor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get sensor details (user-scoped through robot)
router.get("/collision-mesh", async (req, res) => {
  try {
    const sensors = await prisma.sensor.findMany({
      where: {
        robot: { userId: req.user.id },
        type: { in: ["lidar", "proximity", "camera"] },
      },
      include: {
        robot: { select: { id: true, name: true, status: true } },
        readings: {
          orderBy: { timestamp: "desc" },
          take: 5,
        },
      },
    });
    const meshData = sensors.map((s) => ({
      sensorId: s.id,
      sensorName: s.name,
      sensorType: s.type,
      robot: s.robot,
      latestReadings: s.readings,
      maxCollisionRisk: s.readings.length > 0
        ? Math.max(...s.readings.map((r) => r.collisionRisk))
        : 0,
    }));
    res.json(meshData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single sensor
router.get("/:id", async (req, res) => {
  try {
    const sensor = await prisma.sensor.findFirst({
      where: { id: req.params.id, robot: { userId: req.user.id } },
      include: { robot: { select: { id: true, name: true } } },
    });
    if (!sensor) {
      return res.status(404).json({ error: "Sensor not found" });
    }
    res.json(sensor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get readings for a sensor
router.get("/:id/readings", async (req, res) => {
  try {
    const sensor = await prisma.sensor.findFirst({
      where: { id: req.params.id, robot: { userId: req.user.id } },
    });
    if (!sensor) {
      return res.status(404).json({ error: "Sensor not found" });
    }
    const limit = parseInt(req.query.limit) || 50;
    const readings = await prisma.sensorReading.findMany({
      where: { sensorId: sensor.id },
      orderBy: { timestamp: "desc" },
      take: limit,
    });
    res.json(readings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Record a sensor reading
router.post("/:id/readings", async (req, res) => {
  try {
    const { value, collisionRisk } = req.body;
    const sensor = await prisma.sensor.findFirst({
      where: { id: req.params.id, robot: { userId: req.user.id } },
    });
    if (!sensor) {
      return res.status(404).json({ error: "Sensor not found" });
    }
    if (!value) {
      return res.status(400).json({ error: "Value is required" });
    }
    const reading = await prisma.sensorReading.create({
      data: {
        sensorId: sensor.id,
        value,
        collisionRisk: collisionRisk || 0,
      },
    });
    res.status(201).json(reading);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;