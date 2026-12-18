import pool from "../db.js";
import { embed } from "./embeddings.js";

const toVec = (v) => `[${v.join(",")}]`;

export async function saveMemory(userId, content) {
  const v = await embed(content, "RETRIEVAL_DOCUMENT");
  await pool.query(
    `INSERT INTO "Memory" (id, "userId", content, embedding)
     VALUES (gen_random_uuid()::text, $1, $2, $3::vector)`,
    [userId, content, toVec(v)]
  );
}

export async function searchMemories(userId, query, k = 5) {
  const v = await embed(query, "RETRIEVAL_QUERY");
  const { rows } = await pool.query(
    `SELECT content, "createdAt" FROM "Memory"
     WHERE "userId" = $1 AND embedding IS NOT NULL
     ORDER BY embedding <=> $2::vector LIMIT $3`,
    [userId, toVec(v), k]
  );
  return rows;
}

export async function createReminder(userId, text, remindAt) {
  const when = new Date(remindAt);
  if (isNaN(when)) throw new Error("Invalid date");
  await pool.query(
    `INSERT INTO "Reminder" (id, "userId", text, "remindAt")
     VALUES (gen_random_uuid()::text, $1, $2, $3)`,
    [userId, text, when]
  );
}
