import { pgTable, serial, text, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tripsTable = pgTable("trips", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  origin_lat: real("origin_lat").notNull().default(0),
  origin_lon: real("origin_lon").notNull().default(0),
  dest_lat: real("dest_lat").notNull().default(0),
  dest_lon: real("dest_lon").notNull().default(0),
  distance_km: real("distance_km").notNull(),
  duration_min: integer("duration_min").notNull(),
  vehicle_type: text("vehicle_type").notNull().default("car"),
  fuel_used: real("fuel_used"),
  fuel_cost: real("fuel_cost"),
  co2_kg: real("co2_kg"),
  avg_speed_kmh: real("avg_speed_kmh"),
  route_score: real("route_score"),
  started_at: timestamp("started_at").notNull(),
  ended_at: timestamp("ended_at"),
});

export const insertTripSchema = createInsertSchema(tripsTable).omit({ id: true });
export const selectTripSchema = createSelectSchema(tripsTable);

export type InsertTrip = z.infer<typeof insertTripSchema>;
export type Trip = typeof tripsTable.$inferSelect;
