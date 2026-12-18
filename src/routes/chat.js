import express from "express";
import auth from "../middleware/auth.js";
import { chat } from "../service/ai.js";

const router = express.Router();

// body: { message: "text", history: [{ role: "user" | "assistant", text: "..." }] }
router.post("/", auth, async (req, res) => {
  const { message, history = [] } = req.body;
  if (!message) return res.status(400).json({ error: "message required" });

  const past = history.slice(-10).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.text }],
  }));

  try {
    const reply = await chat(req.userId, past, message);
    res.json({ reply });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "MARY had trouble answering" });
  }
});

export default router;
