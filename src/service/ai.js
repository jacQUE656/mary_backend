import "dotenv/config";
import { GoogleGenAI, Type } from "@google/genai";
import { saveMemory, searchMemories, createReminder } from "./memory.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const tools = [
  {
    functionDeclarations: [
      {
        name: "save_memory",
        description: "Save a fact, note, or event the user wants to remember.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            content: {
              type: Type.STRING,
              description: "The memory as one clear, standalone sentence.",
            },
          },
          required: ["content"],
        },
      },
      {
        name: "search_memories",
        description:
          "Search the user's saved memories to answer a question about their past.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            query: { type: Type.STRING, description: "What to look for." },
          },
          required: ["query"],
        },
      },
      {
        name: "set_reminder",
        description: "Set a reminder for a specific date and time.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "What to remind about." },
            remindAt: {
              type: Type.STRING,
              description: "ISO 8601 date-time, e.g. 2026-12-25T09:00:00Z",
            },
          },
          required: ["text", "remindAt"],
        },
      },
    ],
  },
];

const systemPrompt = () =>
  `You are MARY, a warm, concise memory assistant ("Ask me what you forgot").
- When the user tells you something worth remembering, call save_memory.
- When the user asks about their past, call search_memories first, then answer only from what it returns. If nothing relevant comes back, say you don't have it.
- For reminders, call set_reminder.
Current date and time: ${new Date().toISOString()}. Keep replies short.`;

async function runTool(userId, name, args) {
  try {
    if (name === "save_memory") {
      await saveMemory(userId, args.content);
      return { status: "saved" };
    }
    if (name === "search_memories") {
      const rows = await searchMemories(userId, args.query, 5);
      return {
        memories: rows.map((r) => ({ content: r.content, savedAt: r.createdAt })),
      };
    }
    if (name === "set_reminder") {
      await createReminder(userId, args.text, args.remindAt);
      return { status: "reminder set" };
    }
    return { error: "unknown tool" };
  } catch (e) {
    return { error: e.message };
  }
}

export async function chat(userId, history, message) {
  const contents = [...history, { role: "user", parts: [{ text: message }] }];

  for (let i = 0; i < 5; i++) {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL,
      contents,
      config: { systemInstruction: systemPrompt(), tools },
    });

    const calls = response.functionCalls;
    if (!calls?.length) return response.text;

    contents.push(response.candidates[0].content);
    const parts = [];
    for (const call of calls) {
      const result = await runTool(userId, call.name, call.args);
      parts.push({ functionResponse: { name: call.name, response: { result } } });
    }
    contents.push({ role: "user", parts });
  }
  return "Sorry, I got stuck on that. Please try again.";
}
