import React from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Cpu,
  Shield,
  Zap,
  Users,
  Compass,
  CheckCircle,
  Clock,
} from "lucide-react";
import { CityDataState, ModuleType } from "../types";
import { motion } from "motion/react";

interface DashboardViewProps {
  cityData: CityDataState;
  onNavigate: (module: ModuleType) => void;
  isDark: boolean;
}

export default function DashboardView({ cityData, onNavigate, isDark }: DashboardViewProps) {
  const { summary, recentAlerts, traffic, airQuality, energy } = cityData;

  // Calculate some proactive indicators
  const averageCongestion = Math.round(
    traffic.reduce((acc, t) => acc + t.congestion, 0) / traffic.length
  );
  const averageAQI = Math.round(
    airQuality.reduce((acc, a) => acc + a.aqi, 0) / airQuality.length
  );
  const totalEnergyDemand = energy.reduce((acc, e) => acc + e.currentDemand, 0);

  // Proactive automated AI detection list
  const automatedDetections = [
    {
      title: "PM2.5 Pollution Spike Impending",
      details: "East Industrial Zone AQI is projected to hit 125 based on current wind patterns and factory loads.",
      impact: "High health warning for surrounding residential daycare centers.",
      action: "Advisory dispatch & traffic re-routing recommendations active.",
      badge: "Environmental Hazard",
    },
    {
      title: "Traffic Intersection Gridlock",
      details: "Morning volume on Route 9 is exceeding capacity by 18% with active signal lag near Central St.",
      impact: "Commute delays increased by average 14 minutes across downtown hubs.",
      action: "Adjust traffic light timing to prioritize Route 9 throughput.",
      badge: "Infrastructure Bottle-neck",
    },
    {
      title: "Substation 4B Thermal Warning",
      details: "Commercial grid load peak cooling threshold exceeded 90% capacity.",
      impact: "Low threat of brownouts if evening air conditioning demand peaks.",
      action: "Trigger microgrid energy injection from regional battery reserves.",
      badge: "Power Grid Risk",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1e293b] to-[#0f172a] p-8 text-white shadow-2xl border border-slate-800">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10">
          <svg viewBox="0 0 100 100" fill="none" className="h-full w-full stroke-blue-500 stroke-[0.5]">
            <circle cx="50" cy="50" r="40" />
            <circle cx="50" cy="50" r="30" />
            <circle cx="50" cy="50" r="20" />
            <path d="M10,50 L90,50 M50,10 L50,90" />
          </svg>
        </div>

        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold tracking-wider text-blue-400 border border-blue-500/30 backdrop-blur-xs uppercase">
            <Compass className="h-3 w-3" /> Live Operations Room
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight md:text-4xl text-white">
            Decision Intelligence Center
          </h1>
          <p className="mt-2 text-slate-300 text-sm md:text-base leading-relaxed">
            Welcome back. CityMind AI is currently aggregating telemetry from 1,240 edge sensors, profiling environmental baselines, and forecasting municipal bottlenecks.
          </p>

          <div className="mt-6 flex flex-wrap gap-4">
            <button
              onClick={() => onNavigate("chat")}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg hover:bg-blue-700 hover:shadow-blue-900/30 transition-all cursor-pointer"
            >
              Consult AI Agent <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onNavigate("simulator")}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-800/80 border border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-all cursor-pointer"
            >
              Simulate 'What-If' Scenarios
            </button>
          </div>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Overall Health Index */}
        <div className="rounded-2xl border border-slate-800 bg-[#0b0f1a]/65 p-6 shadow-xl hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Metropolis Health Index</span>
            <span className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400 border border-emerald-500/20">
              <Activity className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-4xl font-bold font-mono text-white">{summary.overallHealthIndex}%</span>
            <span className="text-xs font-medium text-emerald-400 flex items-center">
              <TrendingUp className="h-3.5 w-3.5 mr-0.5" /> Stable Baseline
            </span>
          </div>
          <div className="mt-3 overflow-hidden rounded-full bg-slate-800 h-1.5">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${summary.overallHealthIndex}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">Aggregated urban efficiency score across 7 domains.</p>
        </div>

        {/* Traffic Delay */}
        <div className="rounded-2xl border border-slate-800 bg-[#0b0f1a]/65 p-6 shadow-xl hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avg Traffic Congestion</span>
            <span className="rounded-lg bg-amber-500/10 p-2 text-amber-400 border border-amber-500/20">
              <Clock className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-4xl font-bold font-mono text-white">{averageCongestion}%</span>
            <span className="text-xs font-medium text-amber-400">+4.2% from yesterday</span>
          </div>
          <div className="mt-3 overflow-hidden rounded-full bg-slate-800 h-1.5">
            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${averageCongestion}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">Peak delay peaks at 08:00 & 16:00 commute windows.</p>
        </div>

        {/* Environmental Quality */}
        <div className="rounded-2xl border border-slate-800 bg-[#0b0f1a]/65 p-6 shadow-xl hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Mean AQI Index</span>
            <span className="rounded-lg bg-rose-500/10 p-2 text-rose-400 border border-rose-500/20">
              <AlertTriangle className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-4xl font-bold font-mono text-white">{averageAQI}</span>
            <span className="text-xs font-medium text-rose-400">Moderate Threshold</span>
          </div>
          <div className="mt-3 overflow-hidden rounded-full bg-slate-800 h-1.5">
            <div className="h-full bg-rose-500 rounded-full" style={{ width: `${(averageAQI / 150) * 100}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">Impacted heavily by East Industrial factory discharge.</p>
        </div>

        {/* Grid demand */}
        <div className="rounded-2xl border border-slate-800 bg-[#0b0f1a]/65 p-6 shadow-xl hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Grid Load</span>
            <span className="rounded-lg bg-blue-500/10 p-2 text-blue-400 border border-blue-500/20">
              <Zap className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-4xl font-bold font-mono text-white">{totalEnergyDemand} MW</span>
            <span className="text-xs font-medium text-blue-400">Peak Load Safe</span>
          </div>
          <div className="mt-3 overflow-hidden rounded-full bg-slate-800 h-1.5">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: "70%" }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">Total consumption across 4 municipal grid sectors.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Today's High-Level Alerts & Resource Warnings */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-[#111827]/70 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-rose-500/10 p-1.5 text-rose-400 border border-rose-500/20">
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <h3 className="font-display font-bold text-white text-lg">Active Telemetry Alerts</h3>
              </div>
              <button
                onClick={() => onNavigate("alerts")}
                className="text-xs font-semibold text-blue-400 hover:text-blue-300 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                Manage Alerts <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {recentAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`flex flex-col md:flex-row md:items-start gap-4 rounded-xl border p-4 transition-all ${
                    alert.severity === "high"
                      ? "border-rose-500/30 bg-rose-950/20"
                      : "border-amber-500/30 bg-amber-950/20"
                  }`}
                >
                  <div className="mt-0.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xxs font-bold uppercase ${
                        alert.severity === "high"
                          ? "bg-rose-500/20 text-rose-400"
                          : "bg-amber-500/20 text-amber-400"
                      }`}
                    >
                      {alert.severity} priority
                    </span>
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-display text-sm font-bold text-white">{alert.title}</h4>
                      <span className="text-xxs text-slate-500 font-mono">{alert.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{alert.message}</p>
                    <div className="mt-2 flex items-center gap-4 text-xxs text-slate-500">
                      <span>Module: <strong className="font-semibold text-slate-400">{alert.module}</strong></span>
                      <span>Source ID: <strong className="font-mono text-slate-400">M-NODE-{alert.id}</strong></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Proactive Anomalies & Mitigations */}
          <div className="rounded-2xl border border-slate-800 bg-[#0b0f1a]/55 p-6">
            <div className="flex items-center gap-2 pb-4">
              <span className="rounded-lg bg-blue-500/10 p-1.5 text-blue-400 border border-blue-500/20">
                <Cpu className="h-4 w-4" />
              </span>
              <h3 className="font-display font-bold text-white text-lg">AI Proactive Detection Index</h3>
            </div>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Gemini continuously runs background predictive profiling over current sensor feeds, highlighting anomalies before they trigger municipal standard alerts.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {automatedDetections.map((detection, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-slate-800 bg-[#111827]/80 p-4 shadow-xl flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-xxs font-semibold text-blue-400 border border-blue-500/20">
                      {detection.badge}
                    </span>
                    <h4 className="font-display font-bold text-xs text-white mt-1">{detection.title}</h4>
                    <p className="text-xxs text-slate-400 leading-relaxed">{detection.details}</p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-850 space-y-1.5">
                    <div className="text-xxs">
                      <span className="text-slate-500 font-medium">Impact:</span>{" "}
                      <span className="text-slate-300">{detection.impact}</span>
                    </div>
                    <div className="text-xxs flex items-start gap-1">
                      <CheckCircle className="h-3 w-3 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-emerald-400 font-semibold">{detection.action}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Proactive Action Plans & Sector Indexes */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-[#111827]/70 p-6 shadow-2xl">
            <h3 className="font-display font-bold text-white text-lg pb-4 border-b border-slate-800 flex items-center justify-between">
              <span>Sector Efficiency</span>
              <span className="text-xxs text-slate-500 font-mono">Normalized Indexes</span>
            </h3>

            <div className="mt-4 space-y-4">
              {/* Traffic Index */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-400">Public Transit Efficiency</span>
                  <span className="font-bold text-white">76%</span>
                </div>
                <div className="overflow-hidden rounded-full bg-slate-800 h-1.5">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: "76%" }} />
                </div>
              </div>

              {/* Energy Grid */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-400">Renewable Energy Penetration</span>
                  <span className="font-bold text-white">38%</span>
                </div>
                <div className="overflow-hidden rounded-full bg-slate-800 h-1.5">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: "38%" }} />
                </div>
              </div>

              {/* Smart Waste Bins */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-400">Waste Logistics Efficiency</span>
                  <span className="font-bold text-white">84%</span>
                </div>
                <div className="overflow-hidden rounded-full bg-slate-800 h-1.5">
                  <div className="h-full bg-blue-400 rounded-full" style={{ width: "84%" }} />
                </div>
              </div>

              {/* Healthcare Wait */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-400">Clinical Wait Margin</span>
                  <span className="font-bold text-white">55%</span>
                </div>
                <div className="overflow-hidden rounded-full bg-slate-800 h-1.5">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: "55%" }} />
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-slate-950/60 border border-slate-850 p-4 text-center">
              <span className="text-xxs font-bold text-slate-500 uppercase tracking-wider block mb-1">Operational Health Status</span>
              <div className="text-xl font-bold font-display text-emerald-400 flex items-center justify-center gap-1">
                <Shield className="h-5 w-5" /> Highly Stable Secure
              </div>
              <span className="text-xxs text-slate-500 mt-1 block">Audit log verification hash matches block standard.</span>
            </div>
          </div>

          {/* Quick Actions & Policy Recommendation Summary */}
          <div className="rounded-2xl border border-slate-800 bg-[#111827]/70 p-6 shadow-2xl">
            <h3 className="font-display font-bold text-white text-lg pb-4 border-b border-slate-800">
              Immediate Recommendation Actions
            </h3>
            <div className="mt-4 space-y-3">
              <div className="group rounded-xl border border-slate-800 p-3 hover:border-blue-500 bg-slate-900/40 hover:bg-slate-900/70 transition-all">
                <div className="flex justify-between items-start">
                  <span className="rounded-md bg-rose-500/10 px-2 py-0.5 text-xxs font-bold text-rose-400 uppercase border border-rose-500/20">
                    Critical Priority
                  </span>
                  <span className="text-xxs text-slate-500 font-mono">Conf: 94%</span>
                </div>
                <h4 className="font-display font-bold text-xs text-white mt-2 group-hover:text-blue-400 transition-all">Adjust Traffic Congestion lights</h4>
                <p className="text-xxs text-slate-400 mt-1">Adjust green time duration at Zone 5 Route 9 intersection to clear 82% congestion block.</p>
                <button
                  onClick={() => onNavigate("recommendations")}
                  className="mt-2 text-xxs text-blue-400 hover:text-blue-300 hover:underline inline-flex items-center gap-0.5 cursor-pointer font-semibold"
                >
                  Apply Action <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="group rounded-xl border border-slate-800 p-3 hover:border-blue-500 bg-slate-900/40 hover:bg-slate-900/70 transition-all">
                <div className="flex justify-between items-start">
                  <span className="rounded-md bg-amber-500/10 px-2 py-0.5 text-xxs font-bold text-amber-400 uppercase border border-amber-500/20">
                    High Priority
                  </span>
                  <span className="text-xxs text-slate-500 font-mono">Conf: 89%</span>
                </div>
                <h4 className="font-display font-bold text-xs text-white mt-2 group-hover:text-blue-400 transition-all">Dispatch Organic Waste Truck</h4>
                <p className="text-xxs text-slate-400 mt-1">Downtown Zone A bin fill levels have reached 78%. Schedule container dispatch within 4 hours.</p>
                <button
                  onClick={() => onNavigate("recommendations")}
                  className="mt-2 text-xxs text-blue-400 hover:text-blue-300 hover:underline inline-flex items-center gap-0.5 cursor-pointer font-semibold"
                >
                  Schedule Dispatch <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
