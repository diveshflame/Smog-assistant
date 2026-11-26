import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured in server secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function getApiErrorStatus(err: unknown): { status: number; message: string; code: string } {
  const msg = err instanceof Error ? err.message : "Unknown server error";
  if (msg.includes("GEMINI_API_KEY is not configured")) {
    return { status: 503, message: msg, code: "MISSING_API_KEY" };
  }
  if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "Gemini API rate limit reached. Please wait a moment and try again.",
      code: "RESOURCE_EXHAUSTED",
    };
  }
  if (msg.includes("403") || msg.includes("PERMISSION_DENIED") || msg.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message: "Gemini API key was rejected. Check Settings > Secrets.",
      code: "AUTH_ERROR",
    };
  }
  return { status: 500, message: msg, code: "UPSTREAM_ERROR" };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "cleanair-companion" });
  });

  // Live Air Quality + Weather lookup via Open-Meteo (no API key needed; anonymized coordinates)
  app.get("/api/air-quality", async (req, res) => {
    const latRaw = Number(req.query.lat);
    const lonRaw = Number(req.query.lon);
    if (!Number.isFinite(latRaw) || !Number.isFinite(lonRaw)) {
      res.status(400).json({ error: "Valid lat and lon query parameters are required." });
      return;
    }

    // Round to 2 decimal places (~1.1km precision) to respect local-only coordinate privacy
    const lat = Math.round(latRaw * 100) / 100;
    const lon = Math.round(lonRaw * 100) / 100;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    try {
      const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide&hourly=us_aqi,pm2_5,pm10,nitrogen_dioxide&timezone=auto&forecast_days=2`;
      const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&hourly=temperature_2m,wind_speed_10m&timezone=auto&forecast_days=2`;

      const [aqRes, wxRes] = await Promise.all([
        fetch(aqUrl, { signal: controller.signal }),
        fetch(wxUrl, { signal: controller.signal }),
      ]);

      if (!aqRes.ok || !wxRes.ok) {
        throw new Error(`Open-Meteo returned status ${aqRes.status}/${wxRes.status}`);
      }

      const aqData = await aqRes.json();
      const wxData = await wxRes.json();

      const currentAqi = Math.round(aqData?.current?.us_aqi ?? 68);
      const pm25 = Number((aqData?.current?.pm2_5 ?? 20.4).toFixed(1));
      const pm10 = Number((aqData?.current?.pm10 ?? 34.2).toFixed(1));
      const no2 = Number((aqData?.current?.nitrogen_dioxide ?? 22.1).toFixed(1));
      const tempC = Number((wxData?.current?.temperature_2m ?? 2.5).toFixed(1));
      const humidity = Math.round(wxData?.current?.relative_humidity_2m ?? 72);
      const windKmh = Number((wxData?.current?.wind_speed_10m ?? 6.4).toFixed(1));

      const times: string[] = aqData?.hourly?.time ?? [];
      const aqis: number[] = aqData?.hourly?.us_aqi ?? [];
      const pm25s: number[] = aqData?.hourly?.pm2_5 ?? [];
      const temps: number[] = wxData?.hourly?.temperature_2m ?? [];
      const winds: number[] = wxData?.hourly?.wind_speed_10m ?? [];

      const nowMs = Date.now();
      let startIdx = times.findIndex((t) => new Date(t).getTime() >= nowMs - 3600000);
      if (startIdx < 0) startIdx = 0;

      const hourly = times.slice(startIdx, startIdx + 24).map((iso, offset) => {
        const idx = startIdx + offset;
        const dt = new Date(iso);
        const hourLabel = dt.toLocaleTimeString("en-US", {
          hour: "numeric",
          hour12: true,
        });
        return {
          time: iso,
          label: offset === 0 ? "Now" : hourLabel,
          aqi: Math.round(aqis[idx] ?? currentAqi),
          pm25: Number(((pm25s[idx] ?? pm25) || 0).toFixed(1)),
          tempC: Number(((temps[idx] ?? tempC) || 0).toFixed(1)),
          windKmh: Number(((winds[idx] ?? windKmh) || 0).toFixed(1)),
        };
      });

      res.json({
        source: "open-meteo",
        fetchedAt: new Date().toISOString(),
        current: {
          aqi: currentAqi,
          pm25,
          pm10,
          no2,
          tempC,
          humidity,
          windKmh,
        },
        hourly,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to query Open-Meteo.";
      res.status(502).json({
        error: `Live air quality feed unavailable (${message}). Using regional winter baseline.`,
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  // 1. Personalized Low-Emission Daily Routine Generator
  app.post("/api/ai/routine", async (req, res) => {
    try {
      const ai = getGeminiClient();
      const {
        zoneName,
        areaCode,
        aqi,
        pm25,
        no2,
        tempC,
        windKmh,
        localHour,
        profile,
        toggles,
        hourlySummary,
      } = req.body ?? {};

      const prompt = [
        `Generate a personalized, low-emission daily routine for a household dealing with urban air quality.`,
        `Location: ${zoneName || "Urban Zone"} (${areaCode || "Metro"}). Local hour: ${localHour ?? 10}:00.`,
        `Current air & weather: US AQI ${aqi}, PM2.5 ${pm25} ug/m3, NO2 ${no2} ppb, Temp ${tempC}C, Wind ${windKmh} km/h.`,
        `Upcoming hours summary: ${JSON.stringify(hourlySummary || [])}`,
        `Household profile: ${profile?.householdSize ?? 3} residents, children present: ${Boolean(profile?.hasChildren)}, respiratory-sensitive or older members: ${Boolean(profile?.hasSensitiveMembers)}, primary commute: ${profile?.primaryCommute}, heating: ${profile?.heatingSetup}.`,
        `Active action toggles: commute choice = ${toggles?.commuteMode}, indoor mode = ${toggles?.indoorMode}, heating adjustment = ${toggles?.heatingAdjustment}.`,
        `Return exactly 3 time-blocked items covering Morning, Afternoon, and Evening with practical safe indoor vs outdoor windows, home ventilation timing, low-emission transport/lifestyle actions, and why each choice matters.`,
      ].join("\n");

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction:
            "You are CleanAir Companion, a practical environmental health and low-emission lifestyle advisor. Keep advice specific, empathetic, non-alarmist, and tailored to winter temperature inversions and urban smog.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summaryHeadline: {
                type: Type.STRING,
                description: "Concise 1-sentence strategy summary for the day.",
              },
              blocks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    period: {
                      type: Type.STRING,
                      description: "Morning, Afternoon, or Evening",
                    },
                    timeWindow: {
                      type: Type.STRING,
                      description: "e.g. 6:30 AM - 11:00 AM",
                    },
                    exposureStatus: {
                      type: Type.STRING,
                      description: "Safe Window, Caution, or High Exposure",
                    },
                    title: {
                      type: Type.STRING,
                      description: "Actionable title",
                    },
                    outdoorGuidance: {
                      type: Type.STRING,
                      description: "Safe indoor vs outdoor timing guidance",
                    },
                    ventilationAdvice: {
                      type: Type.STRING,
                      description: "Home window & filtration timing advice",
                    },
                    ecoAlternative: {
                      type: Type.STRING,
                      description: "Low-emission transport or heating action",
                    },
                    whyItMatters: {
                      type: Type.STRING,
                      description: "Short plain-language reason tied to local smog dynamics",
                    },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json({
        generatedBy: "gemini",
        model: GEMINI_MODEL,
        ...parsed,
      });
    } catch (err) {
      const info = getApiErrorStatus(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  // 2. DIY Indoor Air Quality (IAQ) & Low-Cost Alternative Advisor
  app.post("/api/ai/diy-advisor", async (req, res) => {
    try {
      const ai = getGeminiClient();
      const { roomSqFt, ceilingFt, budgetUsd, outdoorAqi, outdoorPm25, heatingSetup, zoneName } =
        req.body ?? {};

      const prompt = [
        `Design a practical, low-cost DIY Indoor Air Quality (IAQ) plan for a home in ${zoneName || "an urban winter smog zone"}.`,
        `Room area: ${roomSqFt ?? 320} sq ft, ceiling height: ${ceilingFt ?? 8} ft, budget cap: $${budgetUsd ?? 45}.`,
        `Outdoor AQI: ${outdoorAqi ?? 158}, outdoor PM2.5: ${outdoorPm25 ?? 68} ug/m3. Heating setup: ${heatingSetup || "central forced air"}.`,
        `Prioritize proven, safe, affordable builds such as a MERV-13 box fan purifier, window/door draft sealing, cooking exhaust habits, and balanced winter humidity.`,
      ].join("\n");

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction:
            "You are a building science and indoor air quality specialist helping families reduce indoor PM2.5 affordably without expensive commercial hardware.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              planTitle: { type: Type.STRING },
              targetCadrCfm: { type: Type.INTEGER },
              estimatedPm25DropPercent: { type: Type.INTEGER },
              estimatedTotalCostUsd: { type: Type.INTEGER },
              primaryRecommendation: { type: Type.STRING },
              materials: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              safetyNote: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json({
        generatedBy: "gemini",
        model: GEMINI_MODEL,
        ...parsed,
      });
    } catch (err) {
      const info = getApiErrorStatus(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  // 3. Direct Impact Explainer
  app.post("/api/ai/impact-explainer", async (req, res) => {
    try {
      const ai = getGeminiClient();
      const { actionTitle, actionContext, zoneName, aqi, pm25, no2, profile, impactMetrics } =
        req.body ?? {};

      const prompt = [
        `Explain the direct personal and neighborhood impact of this clean-air action:`,
        `Action: ${actionTitle}`,
        `Details: ${actionContext}`,
        `Context: ${zoneName}, US AQI ${aqi}, PM2.5 ${pm25} ug/m3, NO2 ${no2} ppb.`,
        `Household: ${profile?.householdSize ?? 3} people, children: ${Boolean(profile?.hasChildren)}, sensitive members: ${Boolean(profile?.hasSensitiveMembers)}.`,
        `Estimated daily savings: ${impactMetrics?.co2SavedKg ?? 1.4} kg CO2, ${impactMetrics?.pm25AvoidedGrams ?? 4.2} g PM2.5 avoided, Clean Air Score ${impactMetrics?.cleanAirScore ?? 85}/100.`,
        `Return a clear, empowering explanation covering personal exposure reduction, neighborhood emission impact, and one practical tip to sustain the habit.`,
      ].join("\n");

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction:
            "You are CleanAir Companion's plain-language environmental explainer. Be concise, grounded in atmospheric physics (inversions, cold-start emissions, fine particulate filtration), and encouraging.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              personalExposureImpact: { type: Type.STRING },
              neighborhoodEmissionImpact: { type: Type.STRING },
              winterInversionInsight: { type: Type.STRING },
              nextPracticalStep: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json({
        generatedBy: "gemini",
        model: GEMINI_MODEL,
        ...parsed,
      });
    } catch (err) {
      const info = getApiErrorStatus(err);
      res.status(info.status).json({ error: info.message, code: info.code });
    }
  });

  if (process.env.NODE_ENV === "production") {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CleanAir Companion server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
