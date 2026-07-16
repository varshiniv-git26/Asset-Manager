import { Router } from "express";
import { db } from "@workspace/db";
import { tripsTable } from "@workspace/db";
import { eq, and, gte, sql } from "drizzle-orm";
import { GetAnalyticsSummaryQueryParams } from "@workspace/api-zod";

const router = Router();

function getPeriodStart(period: string): Date | null {
  const now = new Date();
  switch (period) {
    case "week": {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      return d;
    }
    case "month": {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 1);
      return d;
    }
    case "year": {
      const d = new Date(now);
      d.setFullYear(d.getFullYear() - 1);
      return d;
    }
    default:
      return null;
  }
}

router.get("/analytics/summary", async (req, res) => {
  const parsed = GetAnalyticsSummaryQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "userId is required" });
    return;
  }

  const { userId, period } = parsed.data;

  try {
    const periodStart = getPeriodStart(period ?? "month");
    const conditions = [eq(tripsTable.userId, userId)];
    if (periodStart) {
      conditions.push(gte(tripsTable.started_at, periodStart));
    }

    const trips = await db
      .select()
      .from(tripsTable)
      .where(and(...conditions));

    const total_trips = trips.length;
    const total_distance_km = trips.reduce((s, t) => s + t.distance_km, 0);
    const total_duration_min = trips.reduce((s, t) => s + t.duration_min, 0);
    const total_co2_kg = trips.reduce((s, t) => s + (t.co2_kg ?? t.distance_km * 0.21), 0);
    const total_fuel_cost = trips.reduce((s, t) => s + (t.fuel_cost ?? 0), 0);
    const avg_speed_kmh =
      trips.length > 0
        ? trips.reduce((s, t) => s + (t.avg_speed_kmh ?? (t.distance_km / (t.duration_min / 60))), 0) /
          trips.length
        : 0;
    const avg_route_score =
      trips.filter((t) => t.route_score !== null).length > 0
        ? trips.filter((t) => t.route_score !== null).reduce((s, t) => s + (t.route_score ?? 0), 0) /
          trips.filter((t) => t.route_score !== null).length
        : 0;

    // Vehicle usage count
    const trips_by_vehicle: Record<string, number> = {};
    for (const trip of trips) {
      trips_by_vehicle[trip.vehicle_type] = (trips_by_vehicle[trip.vehicle_type] ?? 0) + 1;
    }

    const most_used_vehicle =
      Object.entries(trips_by_vehicle).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "car";

    // Distance by day (last 30 days)
    const dayMap = new Map<string, number>();
    for (const trip of trips) {
      const day = trip.started_at.toISOString().split("T")[0];
      dayMap.set(day, (dayMap.get(day) ?? 0) + trip.distance_km);
    }
    const distance_by_day = Array.from(dayMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, distance_km]) => ({ date, distance_km: Math.round(distance_km * 10) / 10 }));

    res.json({
      total_trips,
      total_distance_km: Math.round(total_distance_km * 10) / 10,
      total_duration_min,
      total_co2_kg: Math.round(total_co2_kg * 10) / 10,
      total_fuel_cost: Math.round(total_fuel_cost * 100) / 100,
      avg_speed_kmh: Math.round(avg_speed_kmh * 10) / 10,
      avg_route_score: Math.round(avg_route_score * 10) / 10,
      most_used_vehicle,
      trips_by_vehicle,
      distance_by_day,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get analytics summary");
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

export default router;
