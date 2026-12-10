import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "../Drizzle/schema/index.js";
import "dotenv/config";
import { Client } from "pg";

export const client = new Client({
  connectionString: process.env.Database_URL as string,
});

const main = async () => {
  await client.connect();
  //   console.log("here..",client)
};
//   main().then(() => {
//       console.log("Connected to the database")
//   }).catch((error) => {
//       console.error("Error connecting to the database:", error)
//   })

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not configured");
}

const sql = neon(databaseUrl);

const db = drizzle(sql, { schema, logger: false });
console.log("Connected to the database");

export default db;
