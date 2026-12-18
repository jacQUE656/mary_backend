import "dotenv/config";
import dns from "node:dns";
import net from "node:net";
import fs from "node:fs";
import pg from "pg";

dns.setDefaultResultOrder("ipv4first");
net.setDefaultAutoSelectFamily(false);

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 30000,
});

await c.connect();
await c.query(fs.readFileSync("schema.sql", "utf8"));
await c.end();
console.log("Tables created");