import React, { useState } from "react";
import {
  TrendingUp,
  Activity,
  MapPin,
  Zap,
  Trash2,
  Calendar,
  Layers,
  Map,
  Grid,
  Info,
} from "lucide-react";
import { CityDataState } from "../types";

interface AnalyticsViewProps {
  cityData: CityDataState;
}

export default function AnalyticsView({ cityData }: AnalyticsViewProps) {
  const [activeTab, setActiveTab] = useState<"traffic" | "air" | "energy" | "waste">("traffic");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedMapNode, setSelectedMapNode] = useState<string | null>("Downtown");

  const { traffic, airQuality, energy, waste } = cityData;

  // Render SVG Line Chart for Traffic Volume / Congestion
  const renderTrafficLineChart = () => {
    const width = 500;
    const height = 200;
    const padding = 30;

    const maxVolume = 11000;
    const maxCongestion = 100;

    // Build line points
    const pointsVolume = traffic.map((t, idx) => {
      const x = padding + (idx * (width - padding * 2)) / (traffic.length - 1);
      const y = height - padding - (t.volume / maxVolume) * (height - padding * 2);
      return { x, y, val: t.volume, hour: t.hour, speed: t.avgSpeed };
    });

    const pointsCongestion = traffic.map((t, idx) => {
      const x = padding + (idx * (width - padding * 2)) / (traffic.length - 1);
      const y = height - padding - (t.congestion / maxCongestion) * (height - padding * 2);
      return { x, y, val: t.congestion, hour: t.hour };
    });

    const dVolume = pointsVolume.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const dCongestion = pointsCongestion.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="space-y-0.5">
            <h4 className="font-display font-bold text-xs text-slate-900 dark:text-slate-100 uppercase tracking-wider">Volume & Congestion vs Hour of Day</h4>
            <p className="text-xxs text-slate-400">Interact with data nodes below to inspect flow velocities.</p>
          </div>
          <div className="flex gap-4 text-xxs font-mono">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand-500" /> Vehicle Volume</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-cyber-amber" /> Congestion Ratio (%)</span>
          </div>
        </div>

        <div className="relative rounded-2xl border border-slate-100 bg-linear-to-b from-slate-50/50 to-white p-4 dark:border-slate-800 dark:bg-slate-950">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-64 overflow-visible">
            {/* Grid Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
              const y = padding + ratio * (height - padding * 2);
              const gridLabel = Math.round(maxVolume * (1 - ratio));
              return (
                <g key={i}>
                  <line x1={padding} y1={y} x2={width - padding} y2={y} className="stroke-slate-100 dark:stroke-slate-800/40" strokeDasharray="3,3" />
                  <text x={padding - 5} y={y + 4} className="fill-slate-400 font-mono text-[8px] text-right" textAnchor="end">{gridLabel}</text>
                </g>
              );
            })}

            {/* X Labels */}
            {pointsVolume.map((p, i) => (
              <text key={i} x={p.x} y={height - 10} className="fill-slate-400 font-mono text-[8px]" textAnchor="middle">{p.hour}</text>
            ))}

            {/* Volume Path with Shading Gradient */}
            <defs>
              <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path d={`${dVolume} L ${pointsVolume[pointsVolume.length - 1].x} ${height - padding} L ${pointsVolume[0].x} ${height - padding} Z`} fill="url(#volGrad)" />
            <path d={dVolume} fill="none" className="stroke-brand-500" strokeWidth="2" strokeLinecap="round" />

            {/* Congestion Line */}
            <path d={dCongestion} fill="none" className="stroke-cyber-amber" strokeWidth="2" strokeDasharray="4,2" />

            {/* Nodes on Hover */}
            {pointsVolume.map((p, i) => (
              <g
                key={i}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer"
              >
                <circle cx={p.x} cy={p.y} r={hoveredIndex === i ? 6 : 4} className="fill-brand-600 stroke-white" strokeWidth="1.5" />
                <circle cx={pointsCongestion[i].x} cy={pointsCongestion[i].y} r={hoveredIndex === i ? 6 : 4} className="fill-cyber-amber stroke-white" strokeWidth="1.5" />

                {/* Invisible larger hover catchment circle */}
                <circle cx={p.x} cy={p.y} r="16" fill="transparent" />
              </g>
            ))}
          </svg>

          {/* Dynamic interactive tooltip overlay */}
          {hoveredIndex !== null && (
            <div className="absolute top-4 right-4 bg-white/95 border border-slate-100 rounded-xl p-3 shadow-md backdrop-blur-sm space-y-1 dark:bg-slate-900/95 dark:border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Telemetry: {traffic[hoveredIndex].hour}</span>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">Volume: <span className="font-bold text-brand-600">{traffic[hoveredIndex].volume} vehicles</span></div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">Congestion: <span className="font-bold text-cyber-amber">{traffic[hoveredIndex].congestion}%</span></div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">Velocity: <span className="font-bold text-cyber-green">{traffic[hoveredIndex].avgSpeed} km/h</span></div>
              {traffic[hoveredIndex].incident && (
                <div className="text-[10px] text-cyber-rose font-semibold bg-cyber-rose/10 px-1.5 py-0.5 rounded-md mt-1">
                  ⚠ Anomaly: {traffic[hoveredIndex].incidentDetails}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render SVG Air Quality Column Chart
  const renderAirQualityChart = () => {
    return (
      <div className="space-y-4">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">AQI Index baseline by Community Zone</span>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {airQuality.map((zone, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-100 bg-white p-4 shadow-xxs space-y-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex justify-between items-start">
                <h4 className="font-display font-bold text-xs text-slate-800 dark:text-slate-200 leading-tight">{zone.zone}</h4>
                <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                  zone.status === "Good"
                    ? "bg-cyber-green/10 text-cyber-green"
                    : "bg-cyber-amber/10 text-cyber-amber"
                }`}>
                  {zone.status}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xxs text-slate-400">
                  <span>PM2.5: {zone.pm25} µg/m³</span>
                  <span>NO₂: {zone.no2} ppb</span>
                </div>
                {/* Horizontal simple micro-bar representing AQI relative to threshold */}
                <div className="overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 h-2">
                  <div className={`h-full rounded-full ${
                    zone.aqi > 100 ? "bg-cyber-rose" : zone.aqi > 50 ? "bg-cyber-amber" : "bg-cyber-green"
                  }`} style={{ width: `${Math.min((zone.aqi / 150) * 100, 100)}%` }} />
                </div>
                <div className="flex justify-between items-center text-xxs font-mono mt-1">
                  <span className="text-slate-400">Sensors AQI Score:</span>
                  <strong className="font-bold text-slate-800 dark:text-slate-200">{zone.aqi} AQI</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Render Radial Sector Gauges for Energy
  const renderEnergyDials = () => {
    return (
      <div className="space-y-4">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Energy Grid Capacity utilization & Renewable support</span>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {energy.map((e, index) => {
            const usagePercent = Math.round((e.currentDemand / e.peakCapacity) * 100);
            return (
              <div
                key={index}
                className="rounded-xl border border-slate-100 bg-white p-4 shadow-xxs text-center space-y-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex justify-between items-center pb-2 border-b border-slate-50 dark:border-slate-800/40 text-left">
                  <span className="font-display font-bold text-xs text-slate-800 dark:text-slate-200">{e.sector}</span>
                  <span className="text-[10px] text-cyber-blue font-mono font-semibold">Demand</span>
                </div>

                {/* SVG Radial Arc Dial representing consumption */}
                <div className="relative h-24 w-24 mx-auto">
                  <svg viewBox="0 0 36 36" className="h-full w-full">
                    <path
                      className="stroke-slate-100 dark:stroke-slate-800"
                      fill="none"
                      strokeWidth="3.5"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="stroke-cyan-500"
                      fill="none"
                      strokeDasharray={`${usagePercent}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-base font-extrabold text-slate-800 dark:text-white leading-tight">{usagePercent}%</span>
                    <span className="text-[8px] text-slate-400 font-medium">Of Load Limit</span>
                  </div>
                </div>

                <div className="text-xxs text-slate-400 font-mono space-y-1">
                  <div className="flex justify-between">
                    <span>In-Use:</span>
                    <strong className="text-slate-600 dark:text-slate-300">{e.currentDemand} MW</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Green Energy:</span>
                    <strong className="text-cyber-green font-semibold">{e.renewableRatio}% Renewable</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Render Interactive Waste Bin Logistics Map
  const renderWasteBinsMap = () => {
    // Map quadrants
    const mapNodes = [
      { id: "Downtown", cx: 120, cy: 90, r: 16, fill: 78, type: "Organic", fillLabel: "Downtown (Zone A)" },
      { id: "Financial", cx: 280, cy: 80, r: 14, fill: 42, type: "Paper", fillLabel: "Financial Sector (Zone B)" },
      { id: "Industrial", cx: 220, cy: 150, r: 20, fill: 89, type: "Hazardous", fillLabel: "East Industrial (Zone C)" },
      { id: "Suburbs", cx: 80, cy: 160, r: 12, fill: 25, type: "Mixed", fillLabel: "West Suburbs (Zone D)" }
    ];

    const activeNode = mapNodes.find((m) => m.id === selectedMapNode) || mapNodes[0];

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Metropolis Smart Waste Bin Ingest Quadrants</span>
            <span className="text-xxs text-slate-400 font-mono flex items-center gap-1"><Layers className="h-3 w-3" /> GIS Overlay Active</span>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60 relative h-72">
            {/* SVG Interactive Map representation */}
            <svg viewBox="0 0 360 220" className="w-full h-full overflow-visible">
              {/* Background abstract city transit lines */}
              <path d="M 40 40 L 320 40 M 120 10 L 120 210 M 280 10 L 280 210 M 20 120 L 340 120 M 40 180 L 320 180" className="stroke-slate-200/50 dark:stroke-slate-800/40" strokeWidth="1" />
              <path d="M 80 160 Q 120 90 220 150 T 280 80" fill="none" className="stroke-brand-500/10" strokeWidth="3" strokeDasharray="3,3" />

              {/* Render Quadrant Nodes */}
              {mapNodes.map((node) => {
                const colorClass = node.fill > 80 ? "#f43f5e" : node.fill > 70 ? "#f59e0b" : "#10b981";
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedMapNode(node.id)}
                    className="cursor-pointer group"
                  >
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={node.r + 4}
                      fill={selectedMapNode === node.id ? "#2563eb" : "transparent"}
                      fillOpacity="0.1"
                      className="transition-all"
                    />
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={node.r}
                      fill={colorClass}
                      fillOpacity="0.2"
                      stroke={colorClass}
                      strokeWidth="1.5"
                      className="transition-all group-hover:scale-110"
                    />
                    <circle cx={node.cx} cy={node.cy} r="4" fill={colorClass} />
                    <text
                      x={node.cx}
                      y={node.cy - node.r - 4}
                      className="fill-slate-700 dark:fill-slate-300 font-display font-semibold text-[7px]"
                      textAnchor="middle"
                    >
                      {node.id} ({node.fill}%)
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="absolute bottom-3 left-3 bg-white/90 border border-slate-100 rounded-lg p-2 shadow-xs text-xxs dark:bg-slate-900/90 dark:border-slate-800">
              <span className="text-[8px] font-bold text-slate-400 block uppercase">Status Indicators:</span>
              <div className="flex gap-2.5 mt-1 font-semibold">
                <span className="flex items-center gap-1 text-cyber-green">● Safe (&lt;50%)</span>
                <span className="flex items-center gap-1 text-cyber-amber">● Alert (70%+)</span>
                <span className="flex items-center gap-1 text-cyber-rose">● Critical (85%+)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Quadrant Dispatch details */}
        <div className="md:col-span-1 rounded-2xl border border-slate-100 bg-white p-5 shadow-xs flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-4">
            <h4 className="font-display font-bold text-slate-950 dark:text-white text-sm pb-2 border-b border-slate-50 dark:border-slate-800/40">
              Selected Zone Logistics
            </h4>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-xxs text-slate-400 block uppercase">Zone Boundary:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{activeNode.fillLabel}</span>
              </div>
              <div>
                <span className="text-xxs text-slate-400 block uppercase">Primary Waste Class:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{activeNode.type}</span>
              </div>
              <div>
                <span className="text-xxs text-slate-400 block uppercase">Mean Container Fill Index:</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-sm font-extrabold ${activeNode.fill > 80 ? "text-cyber-rose" : activeNode.fill > 70 ? "text-cyber-amber" : "text-cyber-green"}`}>
                    {activeNode.fill}%
                  </span>
                  <div className="flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 h-1.5">
                    <div className="h-full bg-slate-500 rounded-full" style={{
                      width: `${activeNode.fill}%`,
                      backgroundColor: activeNode.fill > 80 ? "#f43f5e" : activeNode.fill > 70 ? "#f59e0b" : "#10b981"
                    }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-50 dark:border-slate-800/60 space-y-2">
            {activeNode.fill > 75 ? (
              <div className="rounded-lg bg-cyber-rose/5 border border-cyber-rose/10 p-3 text-xxs text-slate-500">
                <strong className="text-cyber-rose font-bold block">⚠ CRITICAL DISPATCH REQUIRED</strong>
                Smart bins in this sector are exceeding capacity threshold. Trigger route logistics optimizer to clear bins within 3 hours.
              </div>
            ) : (
              <div className="rounded-lg bg-cyber-green/5 border border-cyber-green/10 p-3 text-xxs text-slate-500">
                <strong className="text-cyber-green font-bold block">✓ STATUS STABLE</strong>
                Bin levels are within healthy thresholds. Collection schedule is regular (tomorrow, 06:00).
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Tab Selectors */}
      <div className="flex justify-between items-center border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">Telemetry & GIS Analytics</h2>
          <p className="text-xs text-slate-400 mt-1">Dynamic visual inspection consoles with sub-system sensor breakdowns.</p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl dark:bg-slate-950">
          <button
            onClick={() => setActiveTab("traffic")}
            className={`rounded-lg px-3 py-1.5 text-xxs font-semibold cursor-pointer transition-all ${
              activeTab === "traffic" ? "bg-white text-slate-800 shadow-xxs dark:bg-slate-900 dark:text-slate-100" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Traffic
          </button>
          <button
            onClick={() => setActiveTab("air")}
            className={`rounded-lg px-3 py-1.5 text-xxs font-semibold cursor-pointer transition-all ${
              activeTab === "air" ? "bg-white text-slate-800 shadow-xxs dark:bg-slate-900 dark:text-slate-100" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            AeroBaselines
          </button>
          <button
            onClick={() => setActiveTab("energy")}
            className={`rounded-lg px-3 py-1.5 text-xxs font-semibold cursor-pointer transition-all ${
              activeTab === "energy" ? "bg-white text-slate-800 shadow-xxs dark:bg-slate-900 dark:text-slate-100" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Grid load
          </button>
          <button
            onClick={() => setActiveTab("waste")}
            className={`rounded-lg px-3 py-1.5 text-xxs font-semibold cursor-pointer transition-all ${
              activeTab === "waste" ? "bg-white text-slate-800 shadow-xxs dark:bg-slate-900 dark:text-slate-100" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Smart bins Map
          </button>
        </div>
      </div>

      {/* Dynamic Tab Rendering */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800/60 dark:bg-slate-900">
        {activeTab === "traffic" && renderTrafficLineChart()}
        {activeTab === "air" && renderAirQualityChart()}
        {activeTab === "energy" && renderEnergyDials()}
        {activeTab === "waste" && renderWasteBinsMap()}
      </div>

      {/* Correlative Analytics insights */}
      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6 dark:border-slate-800/60 dark:bg-slate-950 flex flex-col md:flex-row gap-6">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-1.5">
            <span className="rounded-lg bg-cyber-blue/10 p-1 text-cyber-blue"><Info className="h-4 w-4" /></span>
            <h4 className="font-display font-bold text-slate-800 dark:text-slate-200 text-sm">Cross-Domain Telemetry Correlations</h4>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            AI analytics logs indicate a <strong>91.4% correlation</strong> between PM2.5 levels in the East Industrial zone and morning grid peaks between 08:00 and 10:00. This indicates industrial plant power cycles are the major driver of localized environmental baselines.
          </p>
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-1.5">
            <span className="rounded-lg bg-cyber-amber/10 p-1 text-cyber-amber"><TrendingUp className="h-4 w-4" /></span>
            <h4 className="font-display font-bold text-slate-800 dark:text-cyber-amber text-sm">Actionable Mitigation Recommendation</h4>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Structuring a <strong>15% peak load energy shifting mandate</strong> for heavy factories near the East Zone is projected to drop local AQI spikes to Good baseline ranges (&lt;50 AQI), saving $450k in health diagnostic subsidies.
          </p>
        </div>
      </div>
    </div>
  );
}
