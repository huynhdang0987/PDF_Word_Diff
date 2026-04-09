import { defineConfig } from "drizzle-kit";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

export default defineConfig({
  schema: "./src/schema", // 👈 scan toàn bộ folder schema
  out: "./drizzle",       // nơi lưu migration (optional nhưng nên có)
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});