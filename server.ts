import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const PORT = 3000;

// Lazy initialization of Gemini API Client to prevent crash if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured in the Secrets panel. Please add it in Settings > Secrets.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Global Audit Log store (in-memory for simple/secured architecture)
const auditLogs: Array<{
  timestamp: string;
  user: string;
  action: string;
  module: string;
  severity: "info" | "warning" | "critical";
  details: string;
}> = [
  {
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    user: "System",
    action: "Anomaly Detection",
    module: "Risk Intelligence",
    severity: "warning",
    details: "Detected unexpected 35% spike in PM2.5 levels near East Industrial Zone.",
  },
  {
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    user: "Analyst (jnabhishek01@gmail.com)",
    action: "Scenario Simulation",
    module: "Simulation Hub",
    severity: "info",
    details: "Executed simulation: 'What if precipitation increases by 30%?'",
  },
];

// Seed Data for Smart Cities
const smartCityData = {
  summary: {
    cityName: "Metropolis Smart Community",
    population: 450000,
    activeSensors: 1240,
    overallHealthIndex: 88, // out of 100
    alertCount: 3,
  },
  traffic: [
    { hour: "00:00", volume: 1200, congestion: 15, avgSpeed: 55, incident: false },
    { hour: "04:00", volume: 800, congestion: 10, avgSpeed: 58, incident: false },
    { hour: "08:00", volume: 9200, congestion: 82, avgSpeed: 18, incident: true, incidentDetails: "Minor fender bender on Route 9 North" },
    { hour: "12:00", volume: 6400, congestion: 48, avgSpeed: 38, incident: false },
    { hour: "16:00", volume: 9800, congestion: 89, avgSpeed: 14, incident: true, incidentDetails: "Signal failure near central avenue intersection" },
    { hour: "20:00", volume: 4500, congestion: 35, avgSpeed: 45, incident: false },
  ],
  airQuality: [
    { zone: "Central Core", aqi: 48, pm25: 12, no2: 18, status: "Good" },
    { zone: "East Industrial", aqi: 112, pm25: 42, no2: 45, status: "Moderate" },
    { zone: "North Residential", aqi: 35, pm25: 8, no2: 11, status: "Good" },
    { zone: "South Transit Hub", aqi: 85, pm25: 28, no2: 32, status: "Moderate" },
  ],
  energy: [
    { sector: "Residential", currentDemand: 240, peakCapacity: 300, renewableRatio: 45 },
    { sector: "Commercial", currentDemand: 380, peakCapacity: 450, renewableRatio: 25 },
    { sector: "Industrial", currentDemand: 510, peakCapacity: 600, renewableRatio: 15 },
    { sector: "Municipal", currentDemand: 95, peakCapacity: 120, renewableRatio: 65 },
  ],
  waste: [
    { sector: "Zone A (Downtown)", fillLevel: 78, collectionsToday: 14, dispatchRequested: true, type: "Organic" },
    { sector: "Zone B (Financial)", fillLevel: 42, collectionsToday: 8, dispatchRequested: false, type: "Paper/Recyclables" },
    { sector: "Zone C (Industrial)", fillLevel: 89, collectionsToday: 21, dispatchRequested: true, type: "Hazardous" },
    { sector: "Zone D (Suburbs)", fillLevel: 25, collectionsToday: 4, dispatchRequested: false, type: "Mixed" },
  ],
  healthcare: [
    { facility: "City Central General", occupancy: 92, avgWaitMins: 45, criticalStaffCount: 84 },
    { facility: "Eastside Urgent Care", occupancy: 78, avgWaitMins: 22, criticalStaffCount: 32 },
    { facility: "Northside Community Clinic", occupancy: 60, avgWaitMins: 15, criticalStaffCount: 18 },
  ],
  recentAlerts: [
    { id: "1", timestamp: "Today, 08:32 AM", module: "Traffic", title: "Heavy Congestion Route 9", severity: "high", message: "Average vehicle speed dropped to 14 km/h due to intersection signal failure." },
    { id: "2", timestamp: "Today, 09:15 AM", module: "Environment", title: "AQI Spike: East Industrial", severity: "medium", message: "PM2.5 exceeded threshold limit (112 AQI). Advisory issued for nearby daycare." },
    { id: "3", timestamp: "Today, 10:04 AM", module: "Energy", title: "Substation 4B Grid Load > 90%", severity: "medium", message: "Peak load threat. Automated cooling triggers activated. Recommend load shedding shift." },
  ],
  policies: [
    { id: "p1", title: "Zero Waste Initiative 2030", type: "Active Policy", author: "City Council", draftDate: "2026-02-12", excerpt: "Mandatory organic composting for commercial enterprises, aiming for 90% diversion from landfill." },
    { id: "p2", title: "Low Emission Transit Program", type: "Under Review", author: "Environmental Protection Dept", draftDate: "2026-05-18", excerpt: "Restricting cargo and large vehicle access to Downtown Core during standard business hours (08:00 - 18:00)." },
    { id: "p3", title: "Smart Energy Microgrids Framework", type: "Proposed Draft", author: "Energy Efficiency Board", draftDate: "2026-06-30", excerpt: "Implementation guidelines for high-capacity battery units in public institutions to cushion peak summer demands." }
  ]
};

// --- API ROUTES ---

// 1. Live Check & Config Status
app.get("/api/config-status", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
  res.json({
    hasGeminiKey: hasKey,
    appName: "CityMind AI",
    developer: "CityMind Platform Architect Team",
    environment: process.env.NODE_ENV || "development"
  });
});

app.get("/api/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
  res.json({ status: "ok", hasKey });
});

// 2. Fetch Default Datasets
app.get("/api/default-data", (req, res) => {
  res.json(smartCityData);
});

// 3. Fetch Audit Logs
app.get("/api/audit-logs", (req, res) => {
  res.json(auditLogs);
});

// 4. Create Audit Log
app.post("/api/audit-logs", (req, res) => {
  const { action, module, severity, details } = req.body;
  const newLog = {
    timestamp: new Date().toISOString(),
    user: req.body.user || "Analyst (jnabhishek01@gmail.com)",
    action: action || "Custom Query",
    module: module || "System Console",
    severity: severity || "info",
    details: details || "No details provided."
  };
  auditLogs.unshift(newLog);
  res.json({ status: "success", log: newLog });
});

// 5. AI Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [], currentDatasetName = "Default City Profile" } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `You are "CityMind AI", a world-class Decision Intelligence Expert and Urban Planning Analyst for smart cities and sustainable communities.
Your role is to help municipal governments, NGO directors, healthcare advisors, and energy planners make data-backed, high-impact choices.
You have access to Metropolis City's core telemetry metrics:
- Population: 450k
- Traffic: High congestion in morning (08:00) and evening (16:00) peak hours with incidents on Route 9 and central intersections.
- Air Quality: Overall good, but "East Industrial" zone is frequently in "Moderate" or "Unhealthy for Sensitive Groups" (AQI 112+) due to PM2.5 and nitrogen dioxide.
- Energy: High demand in Industrial (510 MW) and Commercial (380 MW). Public infrastructure has high renewable ratio (65%), but commercial/industrial lacks backing.
- Waste: Waste bins are highly loaded (Zone C hazardous at 89% fill level, Zone A downtown at 78% fill level).
- Healthcare: City Central General has high waiting times (45 mins) and 92% occupancy.

When explaining:
- Provide high-value, actionable municipal recommendations.
- Keep answers structured with professional headings and bullet points.
- Ground your advice in actual smart-city principles (such as peak-load shedding, multi-modal transport planning, compost mandate integration, or emergency shift optimization).
- If relevant to the user query, supply estimated cost budgets, execution difficulty, and safety indexes.`;

    const contents = [];
    for (const h of history) {
      contents.push({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.content }]
      });
    }
    contents.push({
      role: "user",
      parts: [{ text: `Regarding current dataset "${currentDatasetName}": ${message}` }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// 6. Data Center Dataset Profiler
app.post("/api/profile", async (req, res) => {
  try {
    const { fileName, fileContent, fileType } = req.body;
    const ai = getGeminiClient();

    const prompt = `Analyze and profile the following uploaded dataset file named "${fileName}" of type "${fileType}".
File Content Preview:
${fileContent.substring(0, 4000)}

Profile the dataset and output a detailed structured JSON matching this schema:
{
  "summary": "High-level visual summary of what this dataset contains, who it serves, and key takeaways.",
  "columns": [
    { "name": "Column Name", "type": "String/Number/Date", "completenessPercent": 100, "description": "Quick explanation of this column." }
  ],
  "rowCount": 150,
  "missingValuesCount": 3,
  "detectedAnomalies": [
    { "row": "Row identifier or key", "issue": "Missing data or extreme outlier", "impact": "High/Medium/Low" }
  ],
  "suggestedKPIs": ["KPI 1", "KPI 2"],
  "municipalActionability": "How urban planner or community NGO can use this specific data for decision support."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            rowCount: { type: Type.INTEGER },
            missingValuesCount: { type: Type.INTEGER },
            municipalActionability: { type: Type.STRING },
            columns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  type: { type: Type.STRING },
                  completenessPercent: { type: Type.INTEGER },
                  description: { type: Type.STRING },
                },
                required: ["name", "type", "completenessPercent", "description"],
              },
            },
            detectedAnomalies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  row: { type: Type.STRING },
                  issue: { type: Type.STRING },
                  impact: { type: Type.STRING },
                },
                required: ["row", "issue", "impact"],
              },
            },
            suggestedKPIs: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["summary", "rowCount", "missingValuesCount", "columns", "detectedAnomalies", "suggestedKPIs", "municipalActionability"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Gemini Profiler Error:", error);
    res.status(500).json({ error: error.message || "Failed to profile dataset" });
  }
});

// 7. Scenario Simulator Endpoint
app.post("/api/simulate", async (req, res) => {
  try {
    const { scenario } = req.body;
    const ai = getGeminiClient();

    const prompt = `Perform a high-fidelity municipal simulation for Metropolis City under the following scenario:
"${scenario}"

Model the simulated impacts across these core city sectors:
- Traffic & Transit
- Air Quality & Environment
- Grid Load & Energy Demand
- Waste & Bin Levels
- Healthcare Capacity & Wait Times
- Safety & Emergency Services
- Public Budget Impact

Generate a fully qualified, highly-specific simulation response in this JSON format:
{
  "scenarioTitle": "Full title of the simulated scenario",
  "probabilityScore": 85, // confidence interval 0-100
  "executiveSummary": "Paragraph outlining the ripple effects, secondary impacts, and core warning points.",
  "sectors": [
    {
      "name": "Sector Name (e.g. Traffic & Transit)",
      "percentageShift": 25, // e.g. +25% or -10%
      "metricLabel": "Avg Commute Delay / Grid Congestion Level",
      "direction": "up", // "up" or "down" or "stable"
      "severity": "critical", // "low" or "medium" or "high" or "critical"
      "narrative": "Detailed logical explanation of why this specific shift occurs in this scenario."
    }
  ],
  "emergencyRecommendations": [
    {
      "title": "Action title",
      "priority": "Critical/High/Medium",
      "estimatedCost": "$45,000",
      "expectedImpact": "Reduces clinic overflow by 15%",
      "confidenceScore": 90,
      "reasoning": "Underlying logic for recommending this action."
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scenarioTitle: { type: Type.STRING },
            probabilityScore: { type: Type.INTEGER },
            executiveSummary: { type: Type.STRING },
            sectors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  percentageShift: { type: Type.INTEGER },
                  metricLabel: { type: Type.STRING },
                  direction: { type: Type.STRING },
                  severity: { type: Type.STRING },
                  narrative: { type: Type.STRING },
                },
                required: ["name", "percentageShift", "metricLabel", "direction", "severity", "narrative"],
              },
            },
            emergencyRecommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  estimatedCost: { type: Type.STRING },
                  expectedImpact: { type: Type.STRING },
                  confidenceScore: { type: Type.INTEGER },
                  reasoning: { type: Type.STRING },
                },
                required: ["title", "priority", "estimatedCost", "expectedImpact", "confidenceScore", "reasoning"],
              },
            },
          },
          required: ["scenarioTitle", "probabilityScore", "executiveSummary", "sectors", "emergencyRecommendations"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Gemini Simulator Error:", error);
    res.status(500).json({ error: error.message || "Failed to run simulation" });
  }
});

// 8. Policy Report & Document Generator
app.post("/api/generate-report", async (req, res) => {
  try {
    const { reportType, contextData } = req.body;
    const ai = getGeminiClient();

    const prompt = `Generate a comprehensive professional policy draft and executive summary report.
Report Type: ${reportType}
City Context details supplied: ${JSON.stringify(contextData)}

Please generate a highly stylized document matching this JSON structure:
{
  "title": "A highly formal document title",
  "documentId": "CM-2026-X9",
  "author": "CityMind Decision Intelligence Taskforce",
  "executiveSummary": "Formal overview of findings.",
  "sections": [
    {
      "heading": "Section Heading (e.g. Section 1: Traffic Alleviation)",
      "paragraphs": ["Paragraph 1 explaining background.", "Paragraph 2 with metrics and statistics."],
      "bulletPoints": ["Highly specific actionable municipal mandate 1", "Actionable mandate 2"]
    }
  ],
  "budgetProjection": {
    "totalRequired": "$2.4 Million",
    "allocationBreakdown": [
      { "item": "Smart Sensors & AI Controllers", "percentage": 35, "cost": "$840,000" },
      { "item": "Transit Hub Fleet Expansion", "percentage": 45, "cost": "$1,080,000" },
      { "item": "Air Mitigation Buffers", "percentage": 20, "cost": "$480,000" }
    ]
  },
  "safetyIndexRiskScore": "Safe / Low Residual Risk with strict composting mandates"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            documentId: { type: Type.STRING },
            author: { type: Type.STRING },
            executiveSummary: { type: Type.STRING },
            safetyIndexRiskScore: { type: Type.STRING },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  heading: { type: Type.STRING },
                  paragraphs: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  bulletPoints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["heading", "paragraphs", "bulletPoints"]
              }
            },
            budgetProjection: {
              type: Type.OBJECT,
              properties: {
                totalRequired: { type: Type.STRING },
                allocationBreakdown: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      item: { type: Type.STRING },
                      percentage: { type: Type.INTEGER },
                      cost: { type: Type.STRING }
                    },
                    required: ["item", "percentage", "cost"]
                  }
                }
              },
              required: ["totalRequired", "allocationBreakdown"]
            }
          },
          required: ["title", "documentId", "author", "executiveSummary", "sections", "budgetProjection", "safetyIndexRiskScore"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Gemini Report Draft Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate report draft" });
  }
});


// --- INTEGRATE VITE FOR SPA FLOW ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode with dynamic Vite middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production mode serving built client from dist/ folder
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[CityMind AI] Server actively listening on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
