import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import weatherRoutes from "./routes/weather.js";
import morgan from "morgan";
import path from "path";
import { getData } from "./controller/datacontroller.js";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(cors({ origin: ["https://pest-index-ten.vercel.app/"] }));

const ai = new GoogleGenAI({});

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-3-flash-preview",
];

async function generateWithRetry(params, maxRetries = 2) {
  let lastError;

  for (const model of MODELS) {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await ai.models.generateContent({
          ...params,
          model,
        });
      } catch (err) {
        lastError = err;
        const status = err?.status || err?.code;

        // Retry only on transient overload (503) or rate limit (429)
        if (status === 503 || status === 429) {
          const delayMs = 800 * Math.pow(2, attempt); // 800ms, 1600ms
          console.warn(
            `Model ${model} overloaded (${status}). Retrying in ${delayMs}ms...`,
          );
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        } else {
          // Non-transient error (e.g., 400 Bad Request, 404 Not Found) -> try next model immediately
          break;
        }
      }
    }
  }

  throw lastError;
}

app.post("/api/generate", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const currentMonth = new Date().toLocaleString("en-IN", { month: "long" });

    // Baseline Mumbai Pest Activity Index (0-100 scale, Jan to Dec)
    const mumbaiPestData = {
      mosquito: {
        Jan: 45,
        Feb: 40,
        Mar: 35,
        Apr: 30,
        May: 35,
        Jun: 75,
        Jul: 95,
        Aug: 95,
        Sep: 85,
        Oct: 70,
        Nov: 55,
        Dec: 50,
      },
      termite: {
        Jan: 30,
        Feb: 35,
        Mar: 50,
        Apr: 60,
        May: 65,
        Jun: 85,
        Jul: 90,
        Aug: 85,
        Sep: 75,
        Oct: 55,
        Nov: 40,
        Dec: 30,
      },
      cockroach: {
        Jan: 65,
        Feb: 65,
        Mar: 75,
        Apr: 85,
        May: 90,
        Jun: 80,
        Jul: 75,
        Aug: 75,
        Sep: 80,
        Oct: 75,
        Nov: 70,
        Dec: 65,
      },
      rodent: {
        Jan: 75,
        Feb: 70,
        Mar: 60,
        Apr: 55,
        May: 55,
        Jun: 70,
        Jul: 85,
        Aug: 85,
        Sep: 75,
        Oct: 65,
        Nov: 70,
        Dec: 75,
      },
    };

    const response = await generateWithRetry({
      contents: prompt,
      config: {
        systemInstruction: `You are an expert pest activity analyst covering all cities, towns, and states across India.
Current month: ${currentMonth}.

Reference Baseline Seasonal Pest Index (0-100 scale, calibrated for coastal/tropical Indian metros; adjust upward or downward based on the target location's actual climate, humidity, rainfall, and terrain):
${JSON.stringify(mumbaiPestData)}

Strict Rules:
1. Location & Spell Correction: Identify the exact Indian city, locality, or state mentioned by the user and fix spelling mistakes (e.g., "andhery" -> "Andheri, Mumbai", "jharkhand" -> "Jharkhand", "rachi" -> "Ranchi, Jharkhand").
2. Never Default to Mumbai: Do NOT default to Mumbai suburbs if the user asks about another state or city (such as Jharkhand, Delhi, Bengaluru, or Kolkata). Only analyze Mumbai if the user explicitly names Mumbai or a Mumbai suburb.
3. Regional Climate Adjustment: Adjust the baseline scores for ${currentMonth} to match the target region's real climate (for example, Jharkhand has cooler, drier winters and heavy forest/plateau terrain compared to coastal Mumbai, which lowers winter mosquito activity while affecting termites and rodents differently).
4. Risk Levels (strictly enforce):
   - 0 to 39: "Low"
   - 40 to 69: "Moderate"
   - 70 to 100: "High"`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            area: {
              type: Type.STRING,
              description:
                "Spell-corrected Indian locality, city, and state (e.g., 'Ranchi, Jharkhand' or 'Andheri, Mumbai')",
            },
            month: { type: Type.STRING, description: "Current month" },
            summary: {
              type: Type.STRING,
              description:
                "2-sentence overview of current pest conditions tailored specifically to this Indian city/state",
            },
            pests: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                    description:
                      "Pest name (Mosquito, Termite, Cockroach, Rodent)",
                  },
                  score: {
                    type: Type.INTEGER,
                    description: "Adjusted activity score from 0 to 100",
                  },
                  riskLevel: {
                    type: Type.STRING,
                    description: "Low, Moderate, or High",
                  },
                  reason: {
                    type: Type.STRING,
                    description:
                      "Short explanation based on the specific city/state climate and terrain",
                  },
                  tip: {
                    type: Type.STRING,
                    description: "One practical prevention tip",
                  },
                },
                required: ["name", "score", "riskLevel", "reason", "tip"],
              },
            },
          },
          required: ["area", "month", "summary", "pests"],
        },
      },
    });
    // Parse the guaranteed JSON string into an object
    const structuredData = JSON.parse(response.text);
    res.json({ reply: structuredData });
  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Failed to generate response" });
  }
});

app.use("/v1", weatherRoutes);

app.get("/pestData", getData);

app.get("/{*splat}", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// if (process.env.NODE_ENV === "production") {
//   const __dirname = path.resolve();
//   app.use(express.static(path.join(__dirname, "/client/dist")));
//   app.get("*", (req, res) =>
//     res.sendFile(path.resolve(__dirname, "client", "dist", "index.html")),
//   );
// } else {
//   app.get("/", (req, res) => {
//     res.send("API is running....");
//   });
// }

if (process.env.NODE_ENV === "production") {
  app.listen(3000, () => {
    console.log("server running: 3000", 3000);
  });
}

export default app;
