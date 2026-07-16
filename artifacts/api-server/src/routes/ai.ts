import { Router } from "express";
import OpenAI from "openai";
import { AiChatBody, AiTripPlanBody, AiRouteScoreBody } from "@workspace/api-zod";

const router = Router();

function getOpenAI(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  return new OpenAI({ apiKey });
}

router.post("/ai/chat", async (req, res) => {
  const parsed = AiChatBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { messages, context } = parsed.data;
  const openai = getOpenAI();

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const systemPrompt = `You are SmartRoute AI's intelligent navigation assistant. You help users with route planning, traffic advice, travel tips, fuel optimization, safety recommendations, and local insights.

Current context:
- Origin: ${context?.origin ?? "Unknown"}
- Destination: ${context?.destination ?? "Unknown"}
- Vehicle: ${context?.vehicleType ?? "car"}
- Weather: ${context?.weather ?? "Unknown"}

Provide concise, helpful, professional responses. Focus on practical navigation and travel advice. Be friendly but efficient — drivers need quick answers.`;

  if (!openai) {
    // Mock response when no API key
    const mockResponses = [
      "Based on current traffic patterns, I recommend taking the highway route — it's about 15 minutes faster than the city route right now.",
      "The weather looks good for your journey. Estimated arrival time is approximately 45 minutes from your current location.",
      "I found 3 optimal routes for you. The fastest avoids the construction zone on the main road and uses the bypass.",
    ];
    const response = mockResponses[Math.floor(Math.random() * mockResponses.length)];
    const words = response.split(" ");
    for (const word of words) {
      res.write(`data: ${JSON.stringify({ content: word + " " })}\n\n`);
      await new Promise((r) => setTimeout(r, 30));
    }
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
    return;
  }

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 1024,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m: { role: "user" | "assistant"; content: string }) => ({
          role: m.role,
          content: m.content,
        })),
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "AI chat failed");
    res.write(`data: ${JSON.stringify({ error: "AI service unavailable" })}\n\n`);
    res.end();
  }
});

router.post("/ai/trip-plan", async (req, res) => {
  const parsed = AiTripPlanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { origin, destination, waypoints, preferences } = parsed.data;
  const openai = getOpenAI();

  if (!openai) {
    res.json({
      title: `Trip from ${origin} to ${destination}`,
      summary: `A well-planned journey from ${origin} to ${destination} with optimal stops along the way.`,
      estimated_duration: "2h 30min",
      estimated_distance: "145 km",
      stops: [
        {
          name: origin,
          type: "start",
          lat: 0,
          lon: 0,
          duration: null,
          notes: "Starting point — check fuel and tire pressure before departing.",
        },
        {
          name: "Midway Rest Stop",
          type: "rest",
          lat: 0,
          lon: 0,
          duration: 20,
          notes: "Recommended break point — fuel station and restaurant available.",
        },
        {
          name: destination,
          type: "end",
          lat: 0,
          lon: 0,
          duration: null,
          notes: "Final destination — parking available nearby.",
        },
      ],
      tips: [
        "Start early morning to avoid peak traffic on the main highway.",
        "Carry water and snacks for the journey.",
        "Check weather forecast before departing.",
        "Enable voice navigation for hands-free guidance.",
      ],
      best_time_to_travel: "Early morning (6 AM - 8 AM) or evening (6 PM - 8 PM)",
    });
    return;
  }

  try {
    const prompt = `Plan a detailed trip from "${origin}" to "${destination}".
${waypoints?.length ? `Waypoints: ${waypoints.join(", ")}` : ""}
${preferences ? `Preferences: vehicle=${preferences.vehicleType ?? "car"}, fuel=${preferences.fuelType ?? "petrol"}, avoid tolls=${preferences.avoidTolls ?? false}, safety mode=${preferences.safetyMode ?? false}` : ""}

Respond ONLY with a valid JSON object (no markdown) with this exact structure:
{
  "title": "string",
  "summary": "string (2-3 sentences)",
  "estimated_duration": "string (e.g. 2h 30min)",
  "estimated_distance": "string (e.g. 145 km)",
  "stops": [{"name":"string","type":"start|waypoint|rest|fuel|attraction|end","lat":0,"lon":0,"duration":null_or_minutes,"notes":"string"}],
  "tips": ["string", "string", "string", "string"],
  "best_time_to_travel": "string"
}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
    });

    const content = completion.choices[0]?.message?.content ?? "{}";
    const plan = JSON.parse(content.replace(/```json?\n?/g, "").replace(/```/g, ""));
    res.json(plan);
  } catch (err) {
    req.log.error({ err }, "AI trip plan failed");
    res.status(500).json({ error: "Failed to generate trip plan" });
  }
});

router.post("/ai/route-score", async (req, res) => {
  const parsed = AiRouteScoreBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { routes, preferences } = parsed.data;
  const openai = getOpenAI();

  if (!openai || routes.length === 0) {
    const scores = routes.map((route, i) => {
      const baseScore = 100 - route.duration_min * 0.3 - route.distance_km * 0.1;
      const trafficPenalty = route.traffic_level === "high" ? -20 : route.traffic_level === "medium" ? -10 : 0;
      const tollPenalty = route.has_tolls ? -5 : 0;
      const score = Math.max(0, Math.min(100, baseScore + trafficPenalty + tollPenalty));
      return {
        route_id: route.id,
        score: Math.round(score * 10) / 10,
        rank: i + 1,
        reasons: [
          `${route.duration_min} min estimated travel time`,
          `${route.distance_km} km total distance`,
          `${route.traffic_level} traffic conditions`,
        ],
        recommendation: i === 0 ? "Best overall choice for your journey" : "Alternative route option",
      };
    });

    scores.sort((a, b) => b.score - a.score);
    scores.forEach((s, i) => (s.rank = i + 1));

    res.json({
      scores,
      best_route_id: scores[0]?.route_id ?? routes[0]?.id ?? "",
      ai_summary: `Based on distance, duration, and traffic analysis, Route 1 is the optimal choice for your journey.`,
    });
    return;
  }

  try {
    const prompt = `Analyze and score these navigation routes for a user traveling by ${preferences?.vehicle_type ?? "car"}.
Priority: ${preferences?.prioritize ?? "fastest"}
Weather: ${preferences?.weather ?? "clear"}

Routes:
${routes
  .map(
    (r) =>
      `- ${r.name}: ${r.distance_km}km, ${r.duration_min}min, ${r.traffic_level} traffic, tolls=${r.has_tolls}, highways=${r.has_highways}`,
  )
  .join("\n")}

Respond ONLY with JSON (no markdown):
{
  "scores": [{"route_id":"string","score":0-100,"rank":1,"reasons":["string"],"recommendation":"string"}],
  "best_route_id": "string",
  "ai_summary": "2-3 sentence summary"
}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 800,
      messages: [{ role: "user", content: prompt }],
    });

    const content = completion.choices[0]?.message?.content ?? "{}";
    const result = JSON.parse(content.replace(/```json?\n?/g, "").replace(/```/g, ""));
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "AI route score failed");
    res.status(500).json({ error: "Failed to score routes" });
  }
});

export default router;
