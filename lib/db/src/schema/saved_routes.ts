import { pgTable, serial, text, real, integer, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const savedRoutesTable = pgTable("saved_routes", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  origin_lat: real("origin_lat").notNull().default(0),
  origin_lon: real("origin_lon").notNull().default(0),
  dest_lat: real("dest_lat").notNull().default(0),
  dest_lon: real("dest_lon").notNull().default(0),
  distance_km: real("distance_km").notNull(),
  duration_min: integer("duration_min").notNull(),
  vehicle_type: text("vehicle_type").notNull().default("car"),
  tags: json("tags").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSavedRouteSchema = createInsertSchema(savedRoutesTable).omit({ id: true, createdAt: true });
export const selectSavedRouteSchema = createSelectSchema(savedRoutesTable);

export type InsertSavedRoute = z.infer<typeof insertSavedRouteSchema>;
export type SavedRoute = typeof savedRoutesTable.$inferSelect;
