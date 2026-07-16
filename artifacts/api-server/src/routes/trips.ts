import { Router } from "express";
import { db } from "@workspace/db";
import { tripsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { RecordTripBody, ListTripsQueryParams, GetTripParams } from "@workspace/api-zod";

const router = Router();

router.get("/trips", async (req, res) => {
  const parsed = ListTripsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "userId is required" });
    return;
  }

  const { userId, limit } = parsed.data;

  try {
    const rows = await db
      .select()
      .from(tripsTable)
      .where(eq(tripsTable.userId, userId))
      .orderBy(desc(tripsTable.started_at))
      .limit(limit ?? 20);

    res.json(
      rows.map((r) => ({
        ...r,
        started_at: r.started_at.toISOString(),
        ended_at: r.ended_at?.toISOString() ?? null,
      })),
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list trips");
    res.status(500).json({ error: "Failed to fetch trips" });
  }
});

router.post("/trips", async (req, res) => {
  const parsed = RecordTripBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid trip data" });
    return;
  }

  try {
    const [inserted] = await db
      .insert(tripsTable)
      .values({
        userId: parsed.data.userId,
        origin: parsed.data.origin,
        destination: parsed.data.destination,
        origin_lat: parsed.data.origin_lat ?? 0,
        origin_lon: parsed.data.origin_lon ?? 0,
        dest_lat: parsed.data.dest_lat ?? 0,
        dest_lon: parsed.data.dest_lon ?? 0,
        distance_km: parsed.data.distance_km,
        duration_min: parsed.data.duration_min,
        vehicle_type: parsed.data.vehicle_type,
        fuel_used: parsed.data.fuel_used ?? null,
        fuel_cost: parsed.data.fuel_cost ?? null,
        co2_kg: parsed.data.co2_kg ?? null,
        avg_speed_kmh: parsed.data.avg_speed_kmh ?? null,
        route_score: parsed.data.route_score ?? null,
        started_at: new Date(parsed.data.started_at),
        ended_at: parsed.data.ended_at ? new Date(parsed.data.ended_at) : null,
      })
      .returning();

    res.status(201).json({
      ...inserted,
      started_at: inserted.started_at.toISOString(),
      ended_at: inserted.ended_at?.toISOString() ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to record trip");
    res.status(500).json({ error: "Failed to record trip" });
  }
});

router.get("/trips/:id", async (req, res) => {
  const parsed = GetTripParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid trip id" });
    return;
  }

  try {
    const [row] = await db
      .select()
      .from(tripsTable)
      .where(eq(tripsTable.id, parsed.data.id))
      .limit(1);

    if (!row) {
      res.status(404).json({ error: "Trip not found" });
      return;
    }

    res.json({
      ...row,
      started_at: row.started_at.toISOString(),
      ended_at: row.ended_at?.toISOString() ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get trip");
    res.status(500).json({ error: "Failed to fetch trip" });
  }
});

export default router;
