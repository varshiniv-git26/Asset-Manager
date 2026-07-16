import { Router } from "express";
import { db } from "@workspace/db";
import { savedRoutesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { SaveRouteBody, ListRoutesQueryParams, GetRouteParams, DeleteRouteParams } from "@workspace/api-zod";

const router = Router();

router.get("/routes", async (req, res) => {
  const parsed = ListRoutesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "userId is required" });
    return;
  }

  const { userId, limit } = parsed.data;

  try {
    const rows = await db
      .select()
      .from(savedRoutesTable)
      .where(eq(savedRoutesTable.userId, userId))
      .orderBy(desc(savedRoutesTable.createdAt))
      .limit(limit ?? 20);

    res.json(
      rows.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      })),
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list routes");
    res.status(500).json({ error: "Failed to fetch routes" });
  }
});

router.post("/routes", async (req, res) => {
  const parsed = SaveRouteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid route data" });
    return;
  }

  try {
    const [inserted] = await db
      .insert(savedRoutesTable)
      .values({
        userId: parsed.data.userId,
        name: parsed.data.name,
        origin: parsed.data.origin,
        destination: parsed.data.destination,
        origin_lat: parsed.data.origin_lat ?? 0,
        origin_lon: parsed.data.origin_lon ?? 0,
        dest_lat: parsed.data.dest_lat ?? 0,
        dest_lon: parsed.data.dest_lon ?? 0,
        distance_km: parsed.data.distance_km,
        duration_min: parsed.data.duration_min,
        vehicle_type: parsed.data.vehicle_type,
        tags: parsed.data.tags,
      })
      .returning();

    res.status(201).json({ ...inserted, createdAt: inserted.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to save route");
    res.status(500).json({ error: "Failed to save route" });
  }
});

router.get("/routes/:id", async (req, res) => {
  const parsed = GetRouteParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid route id" });
    return;
  }

  try {
    const [row] = await db
      .select()
      .from(savedRoutesTable)
      .where(eq(savedRoutesTable.id, parsed.data.id))
      .limit(1);

    if (!row) {
      res.status(404).json({ error: "Route not found" });
      return;
    }

    res.json({ ...row, createdAt: row.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to get route");
    res.status(500).json({ error: "Failed to fetch route" });
  }
});

router.delete("/routes/:id", async (req, res) => {
  const parsed = DeleteRouteParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid route id" });
    return;
  }

  try {
    await db.delete(savedRoutesTable).where(eq(savedRoutesTable.id, parsed.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete route");
    res.status(500).json({ error: "Failed to delete route" });
  }
});

export default router;
