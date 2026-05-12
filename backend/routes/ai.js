import { Router } from "express";
import Anthropic from "@anthropic-ai/sdk";
import prisma from "../config/db.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

let anthropic = null;
function getClient() {
  if (!anthropic) {
    anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return anthropic;
}

// Generate task steps from natural language
router.post("/generate-task", async (req, res) => {
  try {
    const { prompt, robotType, industry } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const client = getClient();
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `You are a collaborative robot task planner for ${industry || "general"} applications.
Given a natural language description, generate a sequence of robot task steps.

Robot type: ${robotType || "arm"}
Task description: ${prompt}

Return a JSON array of steps. Each step must have:
- "action": one of "move", "grip", "release", "wait", "scan", "custom"
- "parameters": object with relevant params (position, force, duration, etc.)
- "description": human-readable description of the step

Return ONLY valid JSON array, no other text.`,
        },
      ],
    });

    const content = message.content[0].text;
    let steps;
    try {
      steps = JSON.parse(content);
    } catch {
      steps = [{ action: "custom", parameters: { raw: content }, description: "AI-generated step" }];
    }

    res.json({ steps });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// AI-optimize grip calibration
router.post("/optimize-grip", async (req, res) => {
  try {
    const { objectType, currentProfile, robotType } = req.body;
    if (!objectType) {
      return res.status(400).json({ error: "objectType is required" });
    }

    const client = getClient();
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 512,
      messages: [
        {
          role: "user",
          content: `You are an expert in robotic gripper calibration for collaborative robots.

Robot type: ${robotType || "arm"}
Object type: ${objectType}
Current profile: ${currentProfile ? JSON.stringify(currentProfile) : "none"}

Suggest optimal grip parameters as a JSON object with:
- "gripForce": number 0-100 (Newtons)
- "gripSpeed": number 0-100 (mm/s)
- "fingerSpread": number 0-180 (degrees)
- "adaptiveMode": boolean
- "reasoning": string explaining the calibration choices

Return ONLY valid JSON, no other text.`,
        },
      ],
    });

    const content = message.content[0].text;
    let suggestion;
    try {
      suggestion = JSON.parse(content);
    } catch {
      suggestion = {
        gripForce: 25,
        gripSpeed: 50,
        fingerSpread: 90,
        adaptiveMode: true,
        reasoning: content,
      };
    }

    res.json({ suggestion });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;