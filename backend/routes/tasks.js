import { Router } from "express";
import prisma from "../config/db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

// List user's tasks
router.get("/", async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { userId: req.user.id },
      include: { _count: { select: { steps: true } } },
      orderBy: { updatedAt: "desc" },
    });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create task
router.post("/", async (req, res) => {
  try {
    const { name, description, status } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Name is required" });
    }
    const task = await prisma.task.create({
      data: {
        name,
        description: description || null,
        status: status || "draft",
        userId: req.user.id,
      },
    });
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single task with steps (user-scoped)
router.get("/:id", async (req, res) => {
  try {
    const task = await prisma.task.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        steps: {
          orderBy: { order: "asc" },
          include: { robot: { select: { id: true, name: true } } },
        },
      },
    });
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update task (user-scoped)
router.put("/:id", async (req, res) => {
  try {
    const { name, description, status } = req.body;
    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Task not found" });
    }
    const task = await prisma.task.update({
      where: { id: req.params.id, userId: req.user.id },
      data: {
        name: name !== undefined ? name : existing.name,
        description: description !== undefined ? description : existing.description,
        status: status !== undefined ? status : existing.status,
      },
    });
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete task (user-scoped)
router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Task not found" });
    }
    await prisma.task.delete({ where: { id: req.params.id, userId: req.user.id } });
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add step to task
router.post("/:id/steps", async (req, res) => {
  try {
    const { action, parameters, robotId, order } = req.body;
    const task = await prisma.task.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }
    if (!action) {
      return res.status(400).json({ error: "Action is required" });
    }
    // Determine order if not provided
    let stepOrder = order;
    if (stepOrder === undefined) {
      const lastStep = await prisma.taskStep.findFirst({
        where: { taskId: task.id },
        orderBy: { order: "desc" },
      });
      stepOrder = lastStep ? lastStep.order + 1 : 0;
    }
    const step = await prisma.taskStep.create({
      data: {
        taskId: task.id,
        robotId: robotId || null,
        order: stepOrder,
        action,
        parameters: parameters || {},
      },
    });
    res.status(201).json(step);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update task step
router.put("/:taskId/steps/:stepId", async (req, res) => {
  try {
    const { action, parameters, robotId, order } = req.body;
    const task = await prisma.task.findFirst({
      where: { id: req.params.taskId, userId: req.user.id },
    });
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }
    const existingStep = await prisma.taskStep.findFirst({
      where: { id: req.params.stepId, taskId: task.id, userId: req.user.id },
    });
    if (!existingStep) {
      return res.status(404).json({ error: "Step not found" });
    }
    const step = await prisma.taskStep.update({
      where: { id: req.params.stepId, userId: req.user.id },
      data: {
        action: action !== undefined ? action : existingStep.action,
        parameters: parameters !== undefined ? parameters : existingStep.parameters,
        robotId: robotId !== undefined ? robotId : existingStep.robotId,
        order: order !== undefined ? order : existingStep.order,
      },
    });
    res.json(step);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete task step
router.delete("/:taskId/steps/:stepId", async (req, res) => {
  try {
    const task = await prisma.task.findFirst({
      where: { id: req.params.taskId, userId: req.user.id },
    });
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }
    const existingStep = await prisma.taskStep.findFirst({
      where: { id: req.params.stepId, taskId: task.id, userId: req.user.id },
    });
    if (!existingStep) {
      return res.status(404).json({ error: "Step not found" });
    }
    await prisma.taskStep.delete({ where: { id: req.params.stepId, userId: req.user.id } });
    res.json({ message: "Step deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;