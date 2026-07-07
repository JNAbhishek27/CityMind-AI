# CityMind AI 🏙️🧠

### **Track 1 Submission: AI-powered Decision Intelligence Platform**

CityMind AI is a comprehensive, production-ready, full-stack **Decision Intelligence Platform** built for smart communities, local governments, NGOs, and city planners. By integrating real-time visualization, predictive modeling, scenario simulation, and conversational RAG (Retrieval-Augmented Generation) powered by **Google Gemini**, CityMind AI translates complex urban datasets into clear, actionable governance insights.

---

## 🚀 Track Alignment & Problem Statement

### **1. Track Selection: Track 1 (Decision Intelligence Platform)**
This project is custom-designed and architected to solve the core challenges outlined in **Track 1**. It acts as a unified hub that ingests diverse urban metrics (mobility, utilities, climate, and safety), tracks key performance indicators, predicts community-wide trends, simulates planning policies, and translates technical telemetry into simple, direct recommendations.

### **2. The Real-World Problem**
Modern municipalities, local committees, and public service operators are flooded with data from smart grids, citizen feedback channels, traffic sensors, and environment meters. However, this data remains highly siloed in disparate databases. Decision-makers lack:
*   A unified interface to spot cross-domain correlations (e.g., how a heatwave affects grid strain and public transit delays simultaneously).
*   The ability to safely simulate policy modifications before spending taxpayer capital.
*   An accessible, conversational channel for non-technical stakeholders to query complex data systems directly.

### **3. The Solution & Practical Impact**
**CityMind AI** bridges this gap. It acts as an **AI-powered command center** that transforms technical data streams into strategic decisions. Local leaders can forecast transit bottlenecks, simulate green-energy grid transitions, view auto-prioritized safety alerts, and generate exportable urban reports—all under the guidance of a conversational Gemini-powered interface.

---

## 🛠️ Unified Architecture & Core Workflow

CityMind AI is designed with a **full-stack secure architecture** to guarantee data privacy and safe execution:

```
  [ Client Browser (React + Tailwind) ]
                ▲
                │ (Secure HTTPS requests)
                ▼
  [ Node.js / Express Server (Vite Middleware) ]
                ▲
                ├─► [ Gemini API Agent (Secure Server-Side @google/genai) ]
                └─► [ Analytical, Simulation & Scenario Engines ]
```

1.  **Frontend Presentation Layer**: Built on React 18 with Vite, utilizing high-density custom dashboard designs, responsive interactive components, and smooth page transitions powered by `motion`.
2.  **Secure Backend Proxy (`server.ts`)**: Built with Express.js to keep sensitive tokens (like `GEMINI_API_KEY`) strictly server-side. It serves API endpoints for dataset ingestion, historical tracking, scenario simulations, and reports.
3.  **Intelligence Engine**: Uses the official, modern `@google/genai` SDK to run server-side LLM calls, querying the context database (Knowledge Hub) to provide contextual, natural-language answers and strategic community guidelines.
4.  **Vercel-Ready Architecture**: Configured with a dedicated server entry point (`api/index.ts`) and customized `vercel.json` rewrites to enable seamless serverless hosting on Vercel without breaking backend Express routing or React routing.

---

## ✨ Features Offered by the Solution

*   📊 **Unified Smart City Dashboard**: High-level, real-time monitoring of air quality index (AQI), traffic flow, energy grid utilization, emergency response performance, and community well-being indexes.
*   💾 **Interactive Data Center**: Ingest, parse, and review structured city datasets, featuring a direct health-check indicator for connected API nodes.
*   💬 **Conversational AI Analyst (RAG)**: Chat with CityMind's AI agent using natural language to query city metrics, analyze logs, and run diagnostic audits.
*   📈 **Multidimensional Analytics**: Track key indicators over time with interactive area, bar, and line visualizations powered by Recharts.
*   🔮 **Predictions & Forecasting**: ML-inspired trend projections mapping utility capacity limits, traffic congestion vectors, and potential resource shortages.
*   🎛️ **Scenario Policy Simulator**: Adjust key levers—such as green energy transition speed, public transit expansion rates, and emergency response budgets—to observe predicted urban impacts instantly.
*   🚨 **Recommendations & Alerts**: Auto-generated proactive recommendations coupled with an emergency alert console for direct simulation of public announcements.
*   🧠 **Knowledge Hub**: A semantic storage area featuring best-practice case studies, global smart city frameworks, and urban compliance standards.
*   📋 **Automated Reports Generator**: Instantly compile visual dashboards and core metrics into formatted, professional strategic reports for public presentation.
*   🛡️ **System Audit Logs**: Fully transparent, immutable logs tracking all administrative actions and algorithmic outputs for democratic accountability.

---

## ⚡ Technologies & Google Services Used

*   **Google Gemini Pro (via `@google/genai`)**: Selected as the core cognitive agent for conversational analytics, semantic knowledge lookup, and generating structured planning recommendations.
*   **Google AI Studio**: Used to prompt, refine, and optimize the model’s system parameters and contextual data guidelines prior to production integration.
*   **Vite + React 18 + TypeScript**: Selected for ultra-fast compilation, safe modular development, and seamless state-management.
*   **Tailwind CSS + Lucide Icons**: Designed for high-contrast, responsive, accessibility-compliant user interfaces.
*   **Recharts**: Provides smooth, hardware-accelerated SVG-based visual reporting.
*   **Express.js (Node.js)**: Runs as the full-stack server proxy, handling server-side API requests, RAG calculations, and secure environment handshakes.

---

## 📦 How to Push to GitHub and Deploy on Vercel

CityMind AI is fully pre-configured for Vercel out of the box with custom serverless mapping.

### **Step 1: Push Your Code to GitHub**
Initialize your local git repository and push to GitHub:
```bash
# Initialize git
git init

# Add all project files
git add .

# Commit changes
git commit -m "feat: initial commit of CityMind AI Platform"

# Add your GitHub repository remote url and push
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

### **Step 2: Connect and Deploy on Vercel**
1.  Log into your [Vercel Dashboard](https://vercel.com).
2.  Click **Add New...** -> **Project**.
3.  Import your GitHub repository (`YOUR_REPO_NAME`).
4.  In the project configuration panel:
    *   **Framework Preset**: Select `Vite` (Vercel will auto-detect the configuration).
    *   **Root Directory**: Leave as `./` (project root).
    *   **Build & Development Settings**: Keep defaults (`npm run build` as build command, outputting to `dist`).
5.  Under **Environment Variables**, add:
    *   `GEMINI_API_KEY` = *[Your Google Gemini API Key]*
6.  Click **Deploy**.

*Vercel will automatically build the React single-page frontend, bundle your backend server as a Serverless function under `/api`, and launch your fully live Decision Intelligence applet!*
