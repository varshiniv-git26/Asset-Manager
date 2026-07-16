import { Router } from "express";
import { GetWeatherCurrentQueryParams, GetWeatherForecastQueryParams } from "@workspace/api-zod";

const router = Router();

const OPENWEATHER_BASE = "https://api.openweathermap.org/data/2.5";

function getApiKey(): string | null {
  return process.env.OPENWEATHER_API_KEY ?? null;
}

router.get("/weather/current", async (req, res) => {
  const parsed = GetWeatherCurrentQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid parameters: lat and lon are required" });
    return;
  }

  const { lat, lon } = parsed.data;
  const apiKey = getApiKey();

  if (!apiKey) {
    // Return simulated data when no API key is configured
    res.json({
      temp: 28,
      feels_like: 31,
      humidity: 72,
      wind_speed: 12,
      wind_deg: 180,
      visibility: 10000,
      description: "Partly cloudy",
      icon: "02d",
      city: "Your Location",
      country: "IN",
      weather: [{ id: 801, main: "Clouds", description: "Partly cloudy", icon: "02d" }],
      alerts: [],
      uv_index: 7,
      rain_1h: null,
    });
    return;
  }

  try {
    const url = `${OPENWEATHER_BASE}/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const response = await fetch(url);
    if (!response.ok) {
      res.status(response.status).json({ error: "Weather service error" });
      return;
    }
    const data = (await response.json()) as Record<string, unknown>;
    const main = data.main as Record<string, unknown>;
    const wind = data.wind as Record<string, unknown>;
    const weatherArr = data.weather as Array<Record<string, unknown>>;
    const sys = data.sys as Record<string, unknown>;
    const rain = data.rain as Record<string, unknown> | undefined;

    res.json({
      temp: main?.temp,
      feels_like: main?.feels_like,
      humidity: main?.humidity,
      wind_speed: wind?.speed,
      wind_deg: wind?.deg,
      visibility: data.visibility,
      description: weatherArr?.[0]?.description ?? "",
      icon: weatherArr?.[0]?.icon ?? "",
      city: data.name ?? "",
      country: sys?.country ?? "",
      weather: weatherArr ?? [],
      alerts: [],
      uv_index: null,
      rain_1h: rain?.["1h"] ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Weather fetch failed");
    res.status(500).json({ error: "Failed to fetch weather data" });
  }
});

router.get("/weather/forecast", async (req, res) => {
  const parsed = GetWeatherForecastQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid parameters: lat and lon are required" });
    return;
  }

  const { lat, lon } = parsed.data;
  const apiKey = getApiKey();

  if (!apiKey) {
    const now = Math.floor(Date.now() / 1000);
    const mockList = Array.from({ length: 5 }, (_, i) => ({
      dt: now + i * 86400,
      temp_min: 22 + i,
      temp_max: 30 + i,
      description: ["Sunny", "Partly cloudy", "Cloudy", "Light rain", "Sunny"][i],
      icon: ["01d", "02d", "03d", "10d", "01d"][i],
      rain: i === 3 ? 2.5 : null,
      wind_speed: 10 + i,
      humidity: 65 + i * 3,
    }));
    res.json({ city: "Your Location", list: mockList });
    return;
  }

  try {
    const url = `${OPENWEATHER_BASE}/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const response = await fetch(url);
    if (!response.ok) {
      res.status(response.status).json({ error: "Weather forecast service error" });
      return;
    }
    const data = (await response.json()) as Record<string, unknown>;
    const list = data.list as Array<Record<string, unknown>>;
    const city = data.city as Record<string, unknown>;

    // Group by day and pick min/max
    const dayMap = new Map<string, typeof list>();
    for (const item of list) {
      const date = new Date((item.dt as number) * 1000).toISOString().split("T")[0];
      if (!dayMap.has(date)) dayMap.set(date, []);
      dayMap.get(date)!.push(item);
    }

    const forecast = Array.from(dayMap.entries())
      .slice(0, 5)
      .map(([, items]) => {
        const temps = items.map((i) => {
          const m = i.main as Record<string, unknown>;
          return { min: m.temp_min as number, max: m.temp_max as number };
        });
        const first = items[0];
        const weather = (first.weather as Array<Record<string, unknown>>)?.[0];
        const wind = first.wind as Record<string, unknown>;
        const main = first.main as Record<string, unknown>;
        const rain = first.rain as Record<string, unknown> | undefined;
        return {
          dt: first.dt,
          temp_min: Math.min(...temps.map((t) => t.min)),
          temp_max: Math.max(...temps.map((t) => t.max)),
          description: weather?.description ?? "",
          icon: weather?.icon ?? "",
          rain: rain?.["3h"] ?? null,
          wind_speed: wind?.speed ?? 0,
          humidity: main?.humidity ?? 0,
        };
      });

    res.json({ city: city?.name ?? "", list: forecast });
  } catch (err) {
    req.log.error({ err }, "Forecast fetch failed");
    res.status(500).json({ error: "Failed to fetch forecast data" });
  }
});

export default router;
