import "dotenv/config";
import dns from "node:dns";
import net from "node:net";
import pg from "pg";

// Some networks cannot reach IPv6; force IPv4 and give slow connections time
dns.setDefaultResultOrder("ipv4first");
net.setDefaultAutoSelectFamily(false);

export default new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 30000,
});
