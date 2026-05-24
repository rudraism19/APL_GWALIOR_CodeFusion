import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // Initialize Gemini Client with designated user-agent
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || "",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // Helper function to call Gemini with exponential backoff retries and model fallbacks
  async function generateContentWithRetry(promptText: string): Promise<any> {
    const modelsToTry = ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
    const maxRetries = 2; // Try up to 3 times per model (1 initial + 2 retries)
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      let delay = 1000; // start with 1 second delay
      for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
        try {
          console.log(`[Gemini] Attempting generation with model "${modelName}" (Attempt ${attempt}/${maxRetries + 1})`);
          const res = await ai.models.generateContent({
            model: modelName,
            contents: promptText,
          });
          console.log(`[Gemini] Success using model "${modelName}"`);
          return res;
        } catch (error: any) {
          lastError = error;
          console.warn(`[Gemini] Model "${modelName}" attempt ${attempt} failed:`, error.message || error);
          if (attempt <= maxRetries) {
            console.log(`[Gemini] Retrying in ${delay}ms...`);
            await new Promise((resolve) => setTimeout(resolve, delay));
            delay *= 2; // Exponential backoff
          }
        }
      }
      console.warn(`[Gemini] Model "${modelName}" completely exhausted. Trying next fallback model if available.`);
    }
    throw lastError || new Error("All tried Gemini models and attempts failed.");
  }

  // API Route for Coach Advice
  app.post("/api/coach-feedback", async (req, res) => {
    try {
      const {
        matchContext,
        batter,
        bowler,
        pitch,
        weather,
        fielders,
        bowlingLine,
        bowlingLength,
        battingShot,
        outcome
      } = req.body;

      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
        return res.status(200).json({
          feedback: `### ⚠️ API Key Config Missing\nYour tactical setups are perfect, Captain! However, the **Gemini API Key** is not configured in your secrets.\n\n**To enable elite AI coaching analysis:**\n1. Click **Settings** in the top-right corner of the AI Studio workspace.\n2. Open the **Secrets** panel.\n3. Add your \`GEMINI_API_KEY\` and restart the server.\n\n### 📡 Game Play Outcome Breakdown\n- **Runs Scored:** **${outcome.runs} Run(s)**\n- **Delivery Path Analysis:** Gaps in the field map allowed the shot (\`${battingShot}\`) targeted into the **${outcome.shotSector}** zone to play out.\n- **Play Record:** ${outcome.commentary}`
        });
      }

      // Format the field positions in plain English
      const fieldersList = fielders
        .map((f: any, idx: number) => `${idx + 1}. ${f.name} (Positioned in ${f.sectorName}, ${f.isDeep ? 'Deep boundary boundary-rider' : 'Inner 30-yard ring'})`)
        .join("\n");

      const prompt = `
You are an expert World-Class Cricket Coach and master tactician advisor.
Review the following live match delivery situation and provide a brilliant, elite tactical breakdown of the Captain's choices.

MATCH CONTEXT:
- Situation: ${matchContext.teamBatting} vs ${matchContext.teamBowling} (${matchContext.runsNeeded} runs needed off ${matchContext.ballsRemaining} balls).
- Pitch Condition: ${pitch.name} (${pitch.description})
- Weather/Overcast: ${weather.name} (${weather.description})

PLAYER MATCH-UP:
- Batter: ${batter.name} (${batter.handedness} Handed, Style: ${batter.style})
- Bowler: ${bowler.name} (Bowling: ${bowler.style})

TACTICAL DECISIONS:
- Bowling Line targeted: ${bowlingLine}
- Bowling Length targeted: ${bowlingLength}
- Batter Shot Choice: ${battingShot}

FIELD PLACEMENTS (9 active players):
${fieldersList}

BALL SIMULATION OUTCOME:
- Result Event: ${outcome.event}
- Runs: ${outcome.runs}
- Details: ${outcome.commentary}

Provide:
1. "### 📊 Tactic Evaluation": Is the choice of bowling line (${bowlingLine}) and length (${bowlingLength}) suitable against a ${batter.style} batter on a ${pitch.name} pitch with ${weather.name} conditions? Mention how the weather and pitch should play a role here (e.g. green/overcast demands full-length swing targeting slips, spinner needs dusty rough patches).
2. "### 🛡️ Field Defense Analysis": Did the captain place their field correctly? Was there an exploited gap? Evaluate if they had a fielder in the zone of the play (${outcome.shotSector}) or if they left huge holes that the bowler let slip (for example, evaluate if they left Babar's leg-side or Virat's cover gap unguarded).
3. "### 💡 Coach's Master Play adjustment": What is the precise tactical adjustment (e.g., bowling wider, shifting a deep fielder, pulling the length back, using a spin trap) that the captain should implement for the next ball?

Speak in a technical, inspiring, direct cricket coach voice. Use authentic cricket terminology (e.g. "corridor of uncertainty", "heavy ball", "death bowling width", "boundary riders", "drying up the singles"). Keep the text around 150-250 words total, formatted in clean, professional markdown headings.
`;

      const response = await generateContentWithRetry(prompt);

      res.json({
        feedback: response.text || "No analysis generated. Check your tactics!"
      });

    } catch (error: any) {
      console.error("Gemini API call failed:", error);
      res.status(500).json({
        error: error.message || "Failed to contact Gemini",
        feedback: "The coach was temporarily distracted or took a break. Please try simulating the ball again! (Error: " + (error.message || "Unknown error") + ")"
      });
    }
  });

  // Serve static assets or mount Vite in dev
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server starting on port ${PORT}...`);
  });
}

startServer();
