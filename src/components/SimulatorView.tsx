import React, { useState } from "react";
import {
  Sparkles,
  Zap,
  Activity,
  Compass,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Award,
  Loader2,
  DollarSign,
  Briefcase,
  HelpCircle,
} from "lucide-react";
import { SimulationResult } from "../types";

interface SimulatorViewProps {
  onAddAuditLog: (action: string, module: string, severity: "info" | "warning" | "critical", details: string) => void;
  hasGeminiKey: boolean;
}

export default function SimulatorView({ onAddAuditLog, hasGeminiKey }: SimulatorViewProps) {
  const [scenarioPrompt, setScenarioPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const presets = [
    { title: "Precipitation increases 25%", prompt: "What if local rainfall and precipitation increases by 25% over the next month?" },
    { title: "Tourism doubles over holidays", prompt: "What if international tourism doubles over the summer holiday season?" },
    { title: "Population grows 15% in 2 years", prompt: "What if local Metropolis population grows by 15% over the next two years?" },
    { title: "Peak heat wave hit +10°F", prompt: "What if a peak heat wave hits Metropolis raising ambient temperature by 10°F for 7 consecutive days?" }
  ];

  const handleSimulate = async (promptText: string) => {
    if (!promptText.trim()) return;
    setScenarioPrompt(promptText);
    setLoading(true);
    setErrorMsg("");

    try {
      if (!hasGeminiKey) {
        // Fallback simulation mock if key is missing to guarantee gorgeous UX
        setTimeout(() => {
          const mockResult: SimulationResult = {
            scenarioTitle: `Simulated Analysis: "${promptText}"`,
            probabilityScore: 78,
            executiveSummary: "This is a simulated scenario impact assessment because GEMINI_API_KEY is not configured. When a live key is connected, Gemini will dynamically model cascading risk matrices, sector percentage shifts, and optimal responses.",
            sectors: [
              { name: "Traffic & Public Transit", percentageShift: 18, metricLabel: "Grid Lock Commute Delay Index", direction: "up", severity: "high", narrative: "Commuter route bottlenecks peak near central transit hubs due to altered transport vectors." },
              { name: "Grid Load & Peak Power", percentageShift: 24, metricLabel: "Megawatt Draw / Cooling Influx", direction: "up", severity: "critical", narrative: "Thermal margins are exceeded across substation grid quadrants, posing minimal brownout risks." },
              { name: "Public Waste & Sanitation", percentageShift: 5, metricLabel: "Solid Container Fill Rate", direction: "up", severity: "low", narrative: "Waste flows remain within standard baseline capacities with minimal collection adjustments." }
            ],
            emergencyRecommendations: [
              { title: "Stage Battery Reserves", priority: "High", estimatedCost: "$12,000", expectedImpact: "Mitigates power grid surge threats by 20%", confidenceScore: 92, reasoning: "Injecting reserve capacities cushioning substations peaks safely." }
            ]
          };
          setSimulationResult(mockResult);
          setLoading(false);
          onAddAuditLog(
            "Simulate Scenario (Simulated fallback)",
            "Simulator Hub",
            "warning",
            `Executed simulated fallback run for scenario: '${promptText}'`
          );
        }, 1500);
        return;
      }

      const response = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario: promptText }),
      });

      if (!response.ok) {
        throw new Error("Simulation endpoint failed to respond.");
      }

      const result = await response.json();
      setSimulationResult(result);
      onAddAuditLog(
        "Simulate Scenario (Success)",
        "Simulator Hub",
        "info",
        `Successfully simulated Metropolis city-wide impact for: '${promptText}'. Gemini modeled ${result.sectors?.length} sectors.`
      );
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to run simulation modeling.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">Scenario Simulator Console</h2>
        <p className="text-xs text-slate-400 mt-1">
          Perform hypothetical "What-If" smart city stress tests. Gemini will simulate cascade effects, project sector percentage shifts, and formulate prioritized countermeasures.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Left Input panel (1 column) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800/60 dark:bg-slate-900">
            <h3 className="font-display font-bold text-slate-950 dark:text-white text-sm pb-2 border-b border-slate-50 dark:border-slate-800/60 flex items-center gap-1.5">
              <Compass className="h-4.5 w-4.5 text-brand-500" /> Stress Variables
            </h3>

            {/* Custom Input */}
            <div className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xxs font-bold text-slate-400 uppercase">Custom 'What-If' Stress Scenario</label>
                <textarea
                  value={scenarioPrompt}
                  onChange={(e) => setScenarioPrompt(e.target.value)}
                  placeholder="e.g. What if local population grows by 25% and heavy winter storms cause peak grid delays?"
                  className="w-full h-24 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 outline-none focus:border-brand-500 resize-none"
                />
              </div>

              <button
                onClick={() => handleSimulate(scenarioPrompt)}
                disabled={loading || !scenarioPrompt.trim()}
                className="w-full rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs py-2.5 cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 transition-all flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                <span>Execute Simulation</span>
              </button>
            </div>

            {/* Presets */}
            <div className="pt-5 mt-5 border-t border-slate-50 dark:border-slate-800/60 space-y-2">
              <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Or Select Preset Scenarios:</span>
              <div className="space-y-1.5">
                {presets.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSimulate(preset.prompt)}
                    disabled={loading}
                    className="w-full text-left rounded-lg border border-slate-50 bg-slate-50/50 p-2 text-xxs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 hover:text-slate-800 cursor-pointer flex justify-between items-center group transition-all"
                  >
                    <span className="truncate pr-1">{preset.title}</span>
                    <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 text-brand-500 transition-all shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Secure compliance disclaimer */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800/60 dark:bg-slate-950">
            <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block mb-1">GCP Monte Carlo Engines</span>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Calculations are generated under Vertex AI smart city baseline metrics, integrating historical standard parameters to prevent model hallucinations.
            </p>
          </div>
        </div>

        {/* Right Output panel (3 columns) */}
        <div className="lg:col-span-3 space-y-6">
          {loading && (
            <div className="rounded-2xl border border-slate-100 bg-white p-12 shadow-xs text-center flex flex-col items-center justify-center space-y-4 min-h-[420px] dark:border-slate-800/60 dark:bg-slate-900">
              <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
              <div className="space-y-1.5 max-w-md">
                <h4 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">Running AI City Simulation Pipeline...</h4>
                <p className="text-xs text-slate-400">
                  Calculating primary, secondary, and tertiary ripple effects across transportation, environment, energy grids, and health institutions.
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-2xl border border-cyber-rose/20 bg-cyber-rose/5 p-6 text-slate-800 dark:text-slate-200">
              <div className="flex items-center gap-2 text-cyber-rose font-bold text-sm">
                <AlertTriangle className="h-5 w-5" />
                <span>Simulation Modeling Failure</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">{errorMsg}</p>
            </div>
          )}

          {!loading && !errorMsg && !simulationResult && (
            <div className="rounded-2xl border border-slate-100 bg-white p-12 shadow-xs text-center flex flex-col items-center justify-center space-y-4 min-h-[420px] dark:border-slate-800/60 dark:bg-slate-900">
              <Sparkles className="h-12 w-12 text-slate-300" />
              <div className="max-w-md space-y-1.5">
                <h4 className="font-display font-bold text-slate-900 dark:text-slate-100">Awaiting Simulation Variable Input</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Enter a hypothetical stressor (e.g. double tourism, heavy rainfall, population shift) on the left panel. Gemini will perform stress assessments, outline sector percentage shifts, and propose cost-weighted municipal action plans.
                </p>
              </div>
            </div>
          )}

          {!loading && !errorMsg && simulationResult && (
            <div className="space-y-6">
              {/* Executive summary block */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800/60 dark:bg-slate-900 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-50 pb-4 dark:border-slate-800/60">
                  <div className="space-y-0.5">
                    <h3 className="font-display font-bold text-slate-950 dark:text-white text-lg">
                      {simulationResult.scenarioTitle}
                    </h3>
                    <span className="text-xxs text-slate-400 font-mono block">Simulated Core: Metropolis Smart Core</span>
                  </div>

                  <div className="text-right">
                    <span className="text-xxs text-slate-400 block uppercase">Sim probability</span>
                    <span className="rounded-full bg-cyber-blue/10 px-2.5 py-1 text-xs font-extrabold text-cyber-blue flex items-center gap-0.5">
                      <Award className="h-4 w-4" /> {simulationResult.probabilityScore}% Probability
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">AI Executive Stress Summary</span>
                  <p className="text-xs text-slate-600 leading-relaxed dark:text-slate-300">{simulationResult.executiveSummary}</p>
                </div>
              </div>

              {/* Sector Specific Shift Bento Grid */}
              <div className="space-y-3">
                <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Modeled Sector Cascade Shifts</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {simulationResult.sectors.map((sec, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-100 bg-white p-4 shadow-xxs flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <h4 className="font-display font-bold text-xs text-slate-800 dark:text-slate-200 leading-tight">{sec.name}</h4>
                          <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                            sec.severity === "critical"
                              ? "bg-cyber-rose/10 text-cyber-rose"
                              : sec.severity === "high"
                              ? "bg-cyber-amber/10 text-cyber-amber"
                              : "bg-cyber-green/10 text-cyber-green"
                          }`}>
                            {sec.severity}
                          </span>
                        </div>

                        <div className="flex items-baseline gap-1.5 pt-1">
                          <span className={`font-display text-2xl font-extrabold ${
                            sec.direction === "up" ? "text-cyber-rose" : "text-cyber-green"
                          }`}>
                            {sec.direction === "up" ? "+" : "-"}{Math.abs(sec.percentageShift)}%
                          </span>
                          <span className="text-xxs text-slate-400">{sec.metricLabel}</span>
                        </div>

                        <p className="text-xxs text-slate-500 leading-relaxed mt-1">{sec.narrative}</p>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-50 dark:border-slate-800/40 flex items-center justify-between text-[10px]">
                        <span className="text-slate-400">Directional Trend:</span>
                        <span className={`font-semibold flex items-center gap-0.5 ${
                          sec.direction === "up" ? "text-cyber-rose" : "text-cyber-green"
                        }`}>
                          {sec.direction === "up" ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                          {sec.direction.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Emergency Recommended Responses */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800/60 dark:bg-slate-900 space-y-4">
                <div className="flex items-center gap-1.5 pb-2 border-b border-slate-50 dark:border-slate-800/60">
                  <span className="rounded-lg bg-cyber-amber/10 p-1.5 text-cyber-amber">
                    <AlertTriangle className="h-4.5 w-4.5" />
                  </span>
                  <h4 className="font-display font-bold text-slate-950 dark:text-white text-sm">Emergency Recommended Countermeasures</h4>
                </div>

                <div className="space-y-4">
                  {simulationResult.emergencyRecommendations.map((rec, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-100 p-4 bg-slate-50/40 flex flex-col md:flex-row justify-between gap-4 dark:border-slate-800 dark:bg-slate-950/25"
                    >
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h5 className="font-display font-bold text-xs text-slate-900 dark:text-slate-100">{rec.title}</h5>
                          <span className="rounded-md bg-cyber-rose/10 px-2 py-0.5 text-xxs font-bold text-cyber-rose uppercase">
                            {rec.priority} Priority
                          </span>
                        </div>
                        <p className="text-xxs text-slate-500 leading-relaxed pt-1">{rec.reasoning}</p>
                      </div>

                      <div className="md:w-60 border-l border-slate-100 pl-4 md:pl-6 space-y-2 text-xxs font-mono dark:border-slate-800 flex flex-col justify-center">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Projected Cost:</span>
                          <strong className="text-slate-700 dark:text-slate-300 flex items-center text-xs"><DollarSign className="h-3.5 w-3.5" />{rec.estimatedCost}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Expected Impact:</span>
                          <strong className="text-cyber-green font-semibold">{rec.expectedImpact}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Confidence:</span>
                          <strong className="text-cyber-blue">{rec.confidenceScore}%</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
