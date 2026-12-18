import "dotenv/config";
import dns from "node:dns";
import net from "node:net";
import pg from "pg";

dns.setDefaultResultOrder("ipv4first");
net.setDefaultAutoSelectFamily(false);

export default new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 30000,
});

const url = new URL(process.env.DATABASE_URL);
console.log("host:", url.hostname, "| port:", url.port || 5432, "| db:", url.pathname);
console.log("dns:", await dns.lookup(url.hostname, { all: true }));

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 20000,
});
try {
  await c.connect();
  console.log("connected:", (await c.query("select 1 as ok")).rows);
} catch (e) {
  console.log("code:", e.code, "| msg:", e.message);
  (e.errors || []).forEach((x) => console.log(" -", x.code, x.address, x.port));
} finally {
  await c.end().catch(() => {});
}