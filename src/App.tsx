import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Database,
  MessageSquare,
  BarChart3,
  TrendingUp,
  Award,
  AlertOctagon,
  Sliders,
  FileText,
  Bell,
  BookOpen,
  Shield,
  Search,
  Key,
  ChevronDown,
  Moon,
  Sun,
  User,
  Terminal,
  Command,
} from "lucide-react";

import { CityDataState, ChatMessage, AuditLog, AlertRecord } from "./types";

// Import custom views
import DashboardView from "./components/DashboardView";
import DataCenterView from "./components/DataCenterView";
import AIChatView from "./components/AIChatView";
import AnalyticsView from "./components/AnalyticsView";
import PredictionsView from "./components/PredictionsView";
import SimulatorView from "./components/SimulatorView";
import ReportsView from "./components/ReportsView";
import KnowledgeHubView from "./components/KnowledgeHubView";
import AuditLogsView from "./components/AuditLogsView";
import RecommendationsAlertsView from "./components/RecommendationsAlertsView";

export default function App() {
  const [activeTab, setActiveTab] = useState<
    | "dashboard"
    | "datacenter"
    | "chat"
    | "analytics"
    | "predictions"
    | "recommendations"
    | "risks"
    | "simulator"
    | "reports"
    | "alerts"
    | "knowledge"
    | "audits"
  >("dashboard");

  const [activeRole, setActiveRole] = useState<"admin" | "analyst" | "citizen" | "ngo">("analyst");
  const [hasGeminiKey, setHasGeminiKey] = useState<boolean>(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    {
      action: "Secure Ingress Handshake",
      module: "Security Manager",
      severity: "info",
      details: "Establishes cryptographic tunnel to regional smart sensor grid.",
      timestamp: new Date(Date.now() - 3600000 * 3).toLocaleTimeString(),
      user: "System Daemon",
    },
    {
      action: "System Boot baseline Audit",
      module: "Audit Engine",
      severity: "info",
      details: "Scans Metropolis physical storage volumes; 100% integrity check.",
      timestamp: new Date(Date.now() - 3600000 * 2).toLocaleTimeString(),
      user: "Security Controller",
    },
    {
      action: "Vertex AI Workspace Configured",
      module: "AI Engine",
      severity: "info",
      details: "Binds model checkpoints under Gemini Flash 3.5 protocols.",
      timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
      user: "AI Architect",
    }
  ]);

  // Global City Telemetry State
  const [cityData, setCityData] = useState<CityDataState>({
    summary: {
      cityName: "Metropolis",
      population: 852000,
      activeSensors: 1240,
      overallHealthIndex: 88,
      alertCount: 2,
    },
    traffic: [
      { hour: "06:00", volume: 2200, congestion: 15, avgSpeed: 52 },
      { hour: "08:00", volume: 9800, congestion: 82, avgSpeed: 18, incident: true, incidentDetails: "Active signal timing delay near Central Avenue" },
      { hour: "10:00", volume: 6200, congestion: 45, avgSpeed: 42 },
      { hour: "12:00", volume: 5500, congestion: 38, avgSpeed: 46 },
      { hour: "14:00", volume: 5900, congestion: 41, avgSpeed: 44 },
      { hour: "16:00", volume: 9100, congestion: 74, avgSpeed: 21 },
      { hour: "18:00", volume: 10400, congestion: 88, avgSpeed: 14, incident: true, incidentDetails: "Route 9 North Bottleneck" },
      { hour: "20:00", volume: 4800, congestion: 35, avgSpeed: 48 }
    ],
    airQuality: [
      { zone: "Downtown Core", pm25: 42, no2: 38, aqi: 48, status: "Good" },
      { zone: "East Industrial", pm25: 98, no2: 84, aqi: 112, status: "Moderate" },
      { zone: "West Suburbs", pm25: 18, no2: 12, aqi: 24, status: "Good" },
      { zone: "Financial Sector", pm25: 35, no2: 28, aqi: 40, status: "Good" }
    ],
    energy: [
      { sector: "Commercial Center", currentDemand: 185, peakCapacity: 250, renewableRatio: 45 },
      { sector: "Industrial Zone", currentDemand: 340, peakCapacity: 400, renewableRatio: 18 },
      { sector: "Residential North", currentDemand: 145, peakCapacity: 200, renewableRatio: 60 },
      { sector: "Municipal Utilities", currentDemand: 85, peakCapacity: 100, renewableRatio: 90 }
    ],
    waste: [
      { sector: "Central Plaza", fillLevel: 78, collectionsToday: 3, dispatchRequested: false, type: "Mixed" },
      { sector: "Industrial Hub", fillLevel: 89, collectionsToday: 1, dispatchRequested: true, type: "Organic" },
      { sector: "North Park", fillLevel: 25, collectionsToday: 2, dispatchRequested: false, type: "Recyclable" }
    ],
    healthcare: [
      { facility: "Eastside urgent care", occupancy: 82, avgWaitMins: 45, criticalStaffCount: 14 }
    ],
    recentAlerts: [
      {
        id: "a1",
        timestamp: "08:14 AM",
        module: "Traffic",
        title: "Route 9 Bottleneck Exceeding Thresholds",
        severity: "high",
        message: "Northbound velocities have decreased under 15 km/h. Peak congestion index reaches 88%. Action timing review advised.",
      },
      {
        id: "a2",
        timestamp: "09:30 AM",
        module: "Environment",
        title: "Industrial PM2.5 Spike",
        severity: "medium",
        message: "Air quality telemetry crossed 100 AQI warning thresholds near heavy factories zone. Trigger local HVAC recycling recommendations.",
      }
    ],
    policies: [
      { id: "p1", title: "Smart Grid battery guidelines", type: "Municipal Code", author: "Energy Efficiency Council", draftDate: "2026-04-12", excerpt: "Battery cycles to buffer summer peak demand." }
    ]
  });

  // Verify if Gemini API key exists by pinging health / checking env variable on startup
  useEffect(() => {
    const verifyApiKey = async () => {
      try {
        const response = await fetch("/api/health");
        if (response.ok) {
          const result = await response.json();
          if (result.hasKey) {
            setHasGeminiKey(true);
            addAuditLog("Key Handshake Verified", "Security Manager", "info", "Gemini API credentials successfully recognized by backend container.");
          } else {
            setHasGeminiKey(false);
            addAuditLog("API Key Missing", "Security Manager", "warning", "No live GEMINI_API_KEY detected. System is running in simulated intelligence mode.");
          }
        }
      } catch (err) {
        console.error("API verification failure", err);
      }
    };
    verifyApiKey();
  }, []);

  // Monitor Ctrl+K / Cmd+K global listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const addAuditLog = (
    action: string,
    module: string,
    severity: "info" | "warning" | "critical",
    details: string
  ) => {
    const newLog: AuditLog = {
      action,
      module,
      severity,
      details,
      timestamp: new Date().toLocaleTimeString(),
      user: activeRole === "admin" ? "Admin Controller" : activeRole === "analyst" ? "Decision Analyst" : "Public User",
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const handleRefreshData = () => {
    // Slight simulation update to show real-time changes
    setCityData((prev) => ({
      ...prev,
      traffic: prev.traffic.map((t) => ({
        ...t,
        volume: t.volume + Math.floor((Math.random() - 0.5) * 400),
      })),
    }));
    addAuditLog("Manual Telemetry Refresh", "Telemetry Ingest", "info", "Successfully updated Metropolis smart grid sensor metrics.");
  };

  const navItems = [
    { id: "dashboard", label: "Executive Dashboard", icon: LayoutDashboard },
    { id: "datacenter", label: "Dataset Catalog", icon: Database },
    { id: "chat", label: "CityMind Agent Console", icon: MessageSquare },
    { id: "analytics", label: "Telemetry & GIS", icon: BarChart3 },
    { id: "predictions", label: "Predictive Outlook", icon: TrendingUp },
    { id: "recommendations", label: "AI Recommendations", icon: Award },
    { id: "risks", label: "Risk Matrix", icon: AlertOctagon },
    { id: "simulator", label: "Scenario Simulator", icon: Sliders },
    { id: "reports", label: "Report Compiler", icon: FileText },
    { id: "alerts", label: "Active Warning Control", icon: Bell, badge: cityData.recentAlerts.length },
    { id: "knowledge", label: "Knowledge Hub RAG", icon: BookOpen },
    { id: "audits", label: "Security & Audits", icon: Shield },
  ];

  const handleCommandJump = (tabId: string) => {
    setActiveTab(tabId as any);
    setCommandPaletteOpen(false);
    setCommandQuery("");
    addAuditLog(`Navigate Tab via CLI`, "System Router", "info", `User jumped to module ${tabId} using Ctrl+K.`);
  };

  return (
    <div className="min-h-screen bg-[#030712] flex flex-col md:flex-row font-sans text-slate-200 antialiased overflow-x-hidden selection:bg-blue-500/25">
      {/* Sidebar Navigation */}
      <aside className="md:w-68 shrink-0 bg-[#0b0f1a] border-r border-slate-800/80 p-5 flex flex-col justify-between h-auto md:h-screen sticky top-0 z-30 shadow-2xl">
        <div className="space-y-6 overflow-y-auto max-h-[85vh]">
          {/* Brand header */}
          <div className="flex items-center gap-2.5 px-1 pb-4 border-b border-slate-800/80">
            <span className="rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 p-2 text-white shadow-lg shadow-blue-500/15">
              <Terminal className="h-5 w-5 animate-pulse" />
            </span>
            <div>
              <h1 className="font-display font-extrabold text-sm tracking-tight text-white leading-tight">CityMind AI</h1>
              <span className="text-[10px] text-blue-400 font-mono font-medium block">Decision Intelligence</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xxs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-blue-600/10 text-blue-400 border-l-2 border-blue-500"
                      : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                    <span className="truncate pr-1">{item.label}</span>
                  </div>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="rounded-full bg-cyber-rose/10 px-1.5 py-0.5 text-[9px] font-bold text-cyber-rose">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User profile / API key validation info at bottom of sidebar */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3.5">
          {/* Key Status Indicator */}
          <div className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/40 p-2.5 text-[10px]">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Key className="h-3.5 w-3.5 text-slate-500" />
              <span>GCP API</span>
            </span>

            {hasGeminiKey ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                ● Live
              </span>
            ) : (
              <span className="text-amber-400 font-semibold flex items-center gap-1" title="To connect actual model inference, use Settings Secrets panel.">
                ● Simulated
              </span>
            )}
          </div>

          {/* Quick instructions to trigger Command Palette */}
          <div className="hidden md:flex items-center justify-between text-[10px] text-slate-500 px-1 font-mono">
            <span>Palette Console:</span>
            <span className="rounded-md bg-slate-900 border border-slate-800 px-1.5 py-0.5 font-bold text-slate-400">⌘K</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen">
        {/* Universal Sticky Top Header */}
        <header className="sticky top-0 bg-[#0b0f1a]/80 backdrop-blur-md border-b border-slate-800/80 h-16 z-20 flex items-center justify-between px-6">
          <div className="flex items-center gap-4 flex-1">
            {/* Direct Command Palette Search bar click catchment */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="w-full max-w-sm rounded-xl border border-slate-850 bg-slate-900/60 px-3 py-1.5 text-xxs font-medium text-slate-400 hover:border-slate-700 text-left flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5 text-slate-500" />
                <span>Quick jump CLI...</span>
              </div>
              <span className="rounded-md bg-slate-950 border border-slate-800 px-1 py-0.5 text-[8px] font-bold text-slate-500 font-mono">
                ⌘K
              </span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            {/* Role indicator dropdown representation */}
            <div className="flex items-center gap-1.5 text-xxs bg-slate-900 px-2.5 py-1.5 rounded-xl border border-slate-800/80">
              <span className="text-slate-400">Workspace Context:</span>
              <span className="capitalize font-extrabold text-blue-400">{activeRole}</span>
            </div>

            {/* Simulated Avatar representing user profile */}
            <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 p-[1.5px] shadow-sm">
                <div className="h-full w-full rounded-full bg-[#0b0f1a] flex items-center justify-center">
                  <User className="h-4.5 w-4.5 text-slate-300" />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Core dynamic content switch stage */}
        <section className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {activeTab === "dashboard" && (
            <DashboardView
              cityData={cityData}
              onNavigate={(tab) => setActiveTab(tab as any)}
              isDark={false}
            />
          )}

          {activeTab === "datacenter" && (
            <DataCenterView
              onAddAuditLog={addAuditLog}
              hasGeminiKey={hasGeminiKey}
            />
          )}

          {activeTab === "chat" && (
            <AIChatView
              onAddAuditLog={addAuditLog}
              hasGeminiKey={hasGeminiKey}
            />
          )}

          {activeTab === "analytics" && (
            <AnalyticsView
              cityData={cityData}
            />
          )}

          {activeTab === "predictions" && (
            <PredictionsView />
          )}

          {(activeTab === "recommendations" || activeTab === "risks" || activeTab === "alerts") && (
            <RecommendationsAlertsView
              cityData={cityData}
              activeView={activeTab}
              onAddAuditLog={addAuditLog}
              onUpdateAlerts={(updated) => setCityData((prev) => ({ ...prev, recentAlerts: updated }))}
            />
          )}

          {activeTab === "simulator" && (
            <SimulatorView
              onAddAuditLog={addAuditLog}
              hasGeminiKey={hasGeminiKey}
            />
          )}

          {activeTab === "reports" && (
            <ReportsView
              onAddAuditLog={addAuditLog}
              hasGeminiKey={hasGeminiKey}
            />
          )}

          {activeTab === "knowledge" && (
            <KnowledgeHubView
              onAddAuditLog={addAuditLog}
              hasGeminiKey={hasGeminiKey}
            />
          )}

          {activeTab === "audits" && (
            <AuditLogsView
              logs={auditLogs}
              activeRole={activeRole}
              onChangeRole={(role) => {
                setActiveRole(role);
                addAuditLog("Authorize Access Shift", "RBAC security", "warning", `Switched operational context to '${role.toUpperCase()}'.`);
              }}
              onRefresh={handleRefreshData}
            />
          )}
        </section>
      </main>

      {/* Global Command Palette CLI dialog modal */}
      {commandPaletteOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-start justify-center pt-[15vh] px-4 z-50 transition-all">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0b0f1a] p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Command className="h-4 w-4 text-blue-400" /> System CLI Navigator
              </span>
              <button
                onClick={() => setCommandPaletteOpen(false)}
                className="rounded-lg p-1 hover:bg-slate-800 text-xxs text-slate-400 hover:text-white cursor-pointer"
              >
                ESC / Close
              </button>
            </div>

            {/* Input inside CLI modal */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Type a module name (e.g. chat, predictions, dataset, reports)..."
                className="w-full rounded-xl border border-slate-850 bg-slate-900/60 py-2.5 pl-9 pr-4 text-xs text-slate-200 outline-none focus:border-blue-500"
              />
            </div>

            {/* Matched Jump targets */}
            <div className="space-y-1">
              <span className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Commands & Modules Jump:</span>
              {navItems
                .filter((item) => item.label.toLowerCase().includes(commandQuery.toLowerCase()))
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleCommandJump(item.id)}
                      className="w-full text-left rounded-lg p-2 hover:bg-slate-800/60 text-xxs font-semibold text-slate-400 hover:text-white cursor-pointer flex justify-between items-center group transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-slate-400 group-hover:text-blue-400" />
                        <span>{item.label}</span>
                      </div>
                      <span className="text-[9px] text-slate-500 opacity-0 group-hover:opacity-100 font-mono">JUMP ↵</span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
