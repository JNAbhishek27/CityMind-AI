import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Sliders,
  DollarSign,
  Activity,
  Zap,
  ArrowRight,
  Shield,
  Loader2,
  Clock,
  PlusCircle,
  TrendingUp,
} from "lucide-react";
import { AlertRecord, CityDataState } from "../types";

interface RecommendationsAlertsViewProps {
  cityData: CityDataState;
  activeView: "recommendations" | "risks" | "alerts";
  onAddAuditLog: (action: string, module: string, severity: "info" | "warning" | "critical", details: string) => void;
  onUpdateAlerts: (newAlerts: AlertRecord[]) => void;
}

export default function RecommendationsAlertsView({
  cityData,
  activeView,
  onAddAuditLog,
  onUpdateAlerts,
}: RecommendationsAlertsViewProps) {
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [activeActions, setActiveActions] = useState<string[]>([]);
  const [acknowledgingId, setAcknowledgingId] = useState<string | null>(null);

  // Recommendations state
  const initialRecommendations = [
    {
      id: "rec1",
      title: "Adjust Traffic Light Timing - Zone 5 Intersection",
      sector: "Traffic",
      priority: "Critical",
      cost: "$5,000",
      impact: "Reduces congestion by 22% during peak commute hours.",
      confidence: 94,
      details: "Sensor feeds indicate signal lag near Central Avenue. Reprogramming green-light cycles will smooth Route 9 northbound lanes.",
    },
    {
      id: "rec2",
      title: "Dispatch Smart Organic Waste Truck - Zone A",
      sector: "Waste Management",
      priority: "High",
      cost: "$12,000",
      impact: "Prevents smart bin overflow. Clears 78% loaded bins within 3 hours.",
      confidence: 89,
      details: "Central Core bin load indexes have crossed target limits. Optimizing route coordinates saves fuel consumption.",
    },
    {
      id: "rec3",
      title: "Mobilize Additional Medical Staff - Eastside Urgent Care",
      sector: "Healthcare",
      priority: "High",
      cost: "$18,000",
      impact: "Reduces patient waiting duration from 45 mins to 18 mins.",
      confidence: 92,
      details: "Respiratory outpatient admissions are trending upward due to industrial AQI spikes. Adding two on-call physicians covers peak surge.",
    },
    {
      id: "rec4",
      title: "Schedule Predictive Road Maintenance - Expressway South",
      sector: "Infrastructure",
      priority: "Medium",
      cost: "$45,000",
      impact: "Extends asphalt lifespan by 3 years. Prevents unscheduled closures.",
      confidence: 84,
      details: "Thermal structural sensors detected early micro-fractures. Pre-patching avoids high emergency construction expenditures.",
    },
  ];

  const handleApplyAction = (recId: string, title: string) => {
    setApplyingId(recId);
    setTimeout(() => {
      setApplyingId(null);
      setActiveActions((prev) => [...prev, recId]);
      onAddAuditLog(
        "Execute Tactical Mitigation",
        "AI Recommendations",
        "info",
        `Successfully applied AI recommendation strategy: '${title}'`
      );
      alert(`Mitigation strategy "${title}" has been authorized and dispatched to regional field operators.`);
    }, 1500);
  };

  const handleAcknowledgeAlert = (alertId: string, title: string) => {
    setAcknowledgingId(alertId);
    setTimeout(() => {
      setAcknowledgingId(null);
      const updated = cityData.recentAlerts.filter((a) => a.id !== alertId);
      onUpdateAlerts(updated);
      onAddAuditLog(
        "Acknowledge Telemetry Alert",
        "Alert Control",
        "info",
        `Cleared and acknowledged municipal alarm: '${title}'`
      );
    }, 1000);
  };

  const handleTriggerMockAlert = () => {
    const idStr = (cityData.recentAlerts.length + 1).toString();
    const newAlert: AlertRecord = {
      id: idStr,
      timestamp: "Just Now",
      module: "Environment",
      title: "Critical NO2 Emissions Spike near East Gate",
      severity: "high",
      message: "Continuous telemetry points indicate nitrogen dioxide levels exceeded 135 ppb near East Industrial. Advisory triggered.",
    };
    onUpdateAlerts([newAlert, ...cityData.recentAlerts]);
    onAddAuditLog(
      "Simulate Telemetry Alarm",
      "Alert Control",
      "warning",
      "Manually triggered critical nitrogen dioxide sensor spike near East Gate to stress-test response pipeline."
    );
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          {activeView === "recommendations" && (
            <>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">AI Optimization Recommendations</h2>
              <p className="text-xs text-slate-400 mt-1">Grounded action plans formulated by Gemini based on telemetry baselines.</p>
            </>
          )}
          {activeView === "risks" && (
            <>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">Risk Intelligence Matrix</h2>
              <p className="text-xs text-slate-400 mt-1">Continuous threat monitors profiling resource limits and weather/environmental hazards.</p>
            </>
          )}
          {activeView === "alerts" && (
            <>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">Active Telemetry Alerts</h2>
              <p className="text-xs text-slate-400 mt-1">Live critical sensor triggers and threshold-bypasses requiring immediate analyst clearance.</p>
            </>
          )}
        </div>

        {activeView === "alerts" && (
          <button
            onClick={handleTriggerMockAlert}
            className="rounded-xl bg-cyber-rose text-white font-semibold text-xs px-4 py-2 hover:bg-rose-700 transition-all cursor-pointer flex items-center gap-1"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Simulate Alarm Spike</span>
          </button>
        )}
      </div>

      {/* Recommendations view layout */}
      {activeView === "recommendations" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Main List (2 columns) */}
          <div className="lg:col-span-2 space-y-4">
            {initialRecommendations.map((rec) => {
              const isApplied = activeActions.includes(rec.id);
              return (
                <div
                  key={rec.id}
                  className={`rounded-2xl border bg-white p-6 shadow-xs flex flex-col justify-between gap-4 dark:border-slate-800/60 dark:bg-slate-900 transition-all ${
                    isApplied ? "border-cyber-green/40 bg-cyber-green/5" : "border-slate-100"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="rounded-md bg-slate-50 px-2 py-0.5 text-xxs font-mono text-slate-400 uppercase dark:bg-slate-950">
                        {rec.sector}
                      </span>
                      <span className={`text-xxs font-extrabold uppercase ${
                        rec.priority === "Critical" ? "text-cyber-rose" : "text-cyber-amber"
                      }`}>
                        {rec.priority} Priority
                      </span>
                    </div>

                    <h4 className="font-display font-bold text-sm text-slate-900 dark:text-slate-100 mt-1">{rec.title}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">{rec.details}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-50 pt-4 dark:border-slate-800/40 text-xxs font-mono">
                    <div className="flex justify-between items-center pr-4 border-r border-slate-50 dark:border-slate-800/40">
                      <span className="text-slate-400">Projected cost:</span>
                      <strong className="text-slate-700 dark:text-slate-200">{rec.cost}</strong>
                    </div>
                    <div className="flex justify-between items-center pr-4 border-r border-slate-50 dark:border-slate-800/40">
                      <span className="text-slate-400">Confidence Score:</span>
                      <strong className="text-cyber-blue font-bold">{rec.confidence}% Rating</strong>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Impact Ratio:</span>
                      <strong className="text-cyber-green font-semibold">{rec.impact.split(".")[0]}</strong>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => handleApplyAction(rec.id, rec.title)}
                      disabled={isApplied || applyingId === rec.id}
                      className={`rounded-xl px-5 py-2.5 text-xs font-semibold cursor-pointer transition-all flex items-center gap-2 ${
                        isApplied
                          ? "bg-cyber-green/10 text-cyber-green cursor-default"
                          : "bg-brand-600 text-white hover:bg-brand-700 shadow-xs"
                      }`}
                    >
                      {applyingId === rec.id ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Dispatching...</span>
                        </>
                      ) : isApplied ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Action Authorized & Dispatched</span>
                        </>
                      ) : (
                        <>
                          <span>Apply Action Strategy</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sidebar parameters (1 column) */}
          <div className="lg:col-span-1 space-y-6">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800/60 dark:bg-slate-900 space-y-4">
              <h4 className="font-display font-bold text-slate-950 dark:text-white text-sm pb-2 border-b border-slate-50 dark:border-slate-800/60 flex items-center gap-1">
                <Sliders className="h-4.5 w-4.5 text-brand-500" /> Dispatch Constraints
              </h4>
              <p className="text-xxs text-slate-500 leading-relaxed">
                By authorizing actions, the smart city controller automatically shifts corresponding municipal staff shifts and traffic timing parameters.
              </p>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950 text-center">
                <span className="text-xxs text-slate-400 uppercase tracking-wider block mb-1">Response Queue health</span>
                <span className="text-base font-extrabold text-cyber-green flex items-center justify-center gap-1 leading-tight">
                  <Shield className="h-4.5 w-4.5" /> Normal / Responsive
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Risk Intelligence view layout */}
      {activeView === "risks" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800/60 dark:bg-slate-900 space-y-4">
              <h3 className="font-display font-bold text-slate-950 dark:text-white text-base pb-3 border-b border-slate-50 dark:border-slate-800/60">
                Threat Matrix
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Gemini continuously scans telemetry inputs to profile city risks. High anomalies trigger automatic alert dispatches.
              </p>

              <div className="space-y-4">
                <div className="rounded-xl border border-cyber-rose/20 bg-cyber-rose/5 p-4 flex gap-4 items-start">
                  <span className="rounded-full bg-cyber-rose/15 p-2 text-cyber-rose block shrink-0">
                    <AlertTriangle className="h-5 w-5" />
                  </span>
                  <div className="text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <strong className="font-semibold text-slate-900 dark:text-slate-100">Localized Air Pollution Spike</strong>
                      <span className="text-[10px] text-cyber-rose font-mono">Severity: CRITICAL</span>
                    </div>
                    <p className="text-slate-500 leading-relaxed">
                      PM2.5 AQI levels hit 112 AQI at East Industrial, exceeding healthy thresholds. Advise closing secondary air inlets in schools downwind.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-cyber-amber/20 bg-cyber-amber/5 p-4 flex gap-4 items-start">
                  <span className="rounded-full bg-cyber-amber/15 p-2 text-cyber-amber block shrink-0">
                    <Sliders className="h-5 w-5" />
                  </span>
                  <div className="text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <strong className="font-semibold text-slate-900 dark:text-slate-100">Morning Commuter Bottleneck</strong>
                      <span className="text-[10px] text-cyber-amber font-mono">Severity: HIGH</span>
                    </div>
                    <p className="text-slate-500 leading-relaxed">
                      Route 9 northbound vehicle speed is lagging under 14 km/h due to an active signal failure near central St.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 rounded-2xl border border-slate-100 bg-slate-50 p-6 dark:border-slate-800/60 dark:bg-slate-950 space-y-4">
            <h4 className="font-display font-bold text-slate-900 dark:text-slate-100 text-sm">Explainable Risk Scores</h4>
            <p className="text-xxs text-slate-400 leading-relaxed">
              Every identified threat is calculated using a cascade model. Probability indexes are cross-referenced with weather patterns and sensor status.
            </p>
            <div className="flex gap-2 items-center text-xxs font-mono text-slate-400">
              <CheckCircle2 className="h-4 w-4 text-cyber-green" />
              <span>Verifiable baseline telemetry</span>
            </div>
          </div>
        </div>
      )}

      {/* Active Alerts view layout */}
      {activeView === "alerts" && (
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800/60 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-50 pb-4 dark:border-slate-800/60">
            <h3 className="font-display font-bold text-slate-950 dark:text-white text-base flex items-center gap-1">
              <Activity className="h-4.5 w-4.5 text-cyber-rose" /> Active Telemetry Warnings
            </h3>
            <span className="text-xxs text-slate-400 font-mono">Active count: {cityData.recentAlerts.length}</span>
          </div>

          <div className="mt-4 space-y-3">
            {cityData.recentAlerts.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">
                ✓ All telemetry lines are clean. No outstanding alarms.
              </div>
            ) : (
              cityData.recentAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-xl border border-slate-100 p-4 hover:border-brand-500 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 dark:border-slate-800 dark:bg-slate-900/40"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                        alert.severity === "high" ? "bg-cyber-rose/10 text-cyber-rose" : "bg-cyber-amber/10 text-cyber-amber"
                      }`}>
                        {alert.severity} priority
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{alert.timestamp}</span>
                    </div>
                    <h4 className="font-display font-bold text-xs text-slate-900 dark:text-slate-100">{alert.title}</h4>
                    <p className="text-xxs text-slate-500 leading-relaxed">{alert.message}</p>
                    <div className="text-[10px] text-slate-400">
                      Sensor Quadrant: <strong className="font-mono text-slate-500">{alert.module}</strong>
                    </div>
                  </div>

                  <button
                    onClick={() => handleAcknowledgeAlert(alert.id, alert.title)}
                    disabled={acknowledgingId === alert.id}
                    className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-2 text-xxs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 cursor-pointer flex items-center gap-1 transition-all shrink-0"
                  >
                    {acknowledgingId === alert.id ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        <span>Clearing...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-cyber-green" />
                        <span>Clear Warning</span>
                      </>
                    )}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
