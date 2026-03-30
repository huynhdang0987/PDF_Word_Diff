import { pgTable, serial, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const comparisonsTable = pgTable("comparisons", {
  id: serial("id").primaryKey(),
  leftFileName: text("left_file_name").notNull(),
  rightFileName: text("right_file_name").notNull(),
  stats: jsonb("stats").notNull(),
  rows: jsonb("rows").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertComparisonSchema = createInsertSchema(comparisonsTable).omit({ id: true, createdAt: true });
export type InsertComparison = z.infer<typeof insertComparisonSchema>;
export type Comparison = typeof comparisonsTable.$inferSelect;
