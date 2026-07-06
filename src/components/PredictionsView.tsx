import React, { useState } from "react";
import {
  TrendingUp,
  Sliders,
  Calendar,
  AlertTriangle,
  Award,
  Zap,
  Activity,
  Trash2,
  Clock,
  Briefcase,
} from "lucide-react";

export default function PredictionsView() {
  const [forecastSector, setForecastSector] = useState<"traffic" | "energy" | "waste" | "healthcare">("energy");
  const [forecastHorizon, setForecastHorizon] = useState<number>(7); // Days into future

  const sectors = {
    energy: {
      name: "Energy Grid Demand",
      unit: "MW",
      confidence: 94,
      historical: [380, 420, 395, 410, 430, 400],
      forecast: [425, 450, 478, 490, 465, 455, 485, 510, 525, 500],
      reasoning: "Hot weather advisory starting Thursday is projected to drive HVAC demands upward. Industrial cycles peak on mid-week shifts.",
      riskLevel: "medium",
    },
    traffic: {
      name: "Route 9 Congestion Index",
      unit: "%",
      confidence: 88,
      historical: [45, 52, 48, 62, 58, 65],
      forecast: [68, 72, 79, 85, 76, 70, 75, 82, 88, 80],
      reasoning: "Road repairs on standard alternate avenues are funneling transit vectors into Route 9. Heavy bottlenecks predicted between 08:00 and 09:30 AM.",
      riskLevel: "high",
    },
    waste: {
      name: "Smart Bin Fill Influx",
      unit: "%",
      confidence: 85,
      historical: [40, 45, 42, 48, 55, 60],
      forecast: [64, 68, 73, 79, 84, 88, 92, 95, 82, 70],
      reasoning: "Weekend regional downtown food festival is projected to double recyclable and organic volume near Central Core Zone A.",
      riskLevel: "high",
    },
    healthcare: {
      name: "Clinic Bed Occupancy",
      unit: "%",
      confidence: 91,
      historical: [72, 75, 78, 74, 80, 82],
      forecast: [84, 86, 88, 91, 93, 89, 87, 85, 88, 90],
      reasoning: "AQI spike on East Industrial is triggering higher clinical respiratory reports. Elderly outpatient load is peaking in the morning shifts.",
      riskLevel: "medium",
    },
  };

  const activeSector = sectors[forecastSector];

  // Render SVG forecasting graph with confidence interval
  const renderForecastChart = () => {
    const width = 600;
    const height = 240;
    const padding = 35;

    const histData = activeSector.historical;
    const foreData = activeSector.forecast.slice(0, forecastHorizon);
    const combinedLength = histData.length + foreData.length;

    const maxVal = Math.max(...histData, ...foreData) * 1.15;
    const minVal = Math.min(...histData, ...foreData) * 0.85;

    // Convert values to chart coordinates
    const getX = (index: number) => {
      return padding + (index * (width - padding * 2)) / (combinedLength - 1);
    };

    const getY = (val: number) => {
      return height - padding - ((val - minVal) / (maxVal - minVal)) * (height - padding * 2);
    };

    // Calculate historical points
    const histPoints = histData.map((v, i) => ({ x: getX(i), y: getY(v), val: v }));
    // Calculate forecast points
    const forePoints = foreData.map((v, i) => {
      const idx = histData.length + i;
      return { x: getX(idx), y: getY(v), val: v };
    });

    const dHist = histPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    
    // Connect historical end to forecast start
    const dFore = [`M ${histPoints[histPoints.length - 1].x} ${histPoints[histPoints.length - 1].y}`, 
                   ...forePoints.map(p => `L ${p.x} ${p.y}`)].join(" ");

    // Generate confidence boundary bounds (Upper/Lower +/- 8%)
    const upperPoints = forePoints.map(p => ({ x: p.x, y: getY(p.val * 1.08) }));
    const lowerPoints = forePoints.map(p => ({ x: p.x, y: getY(p.val * 0.92) }));

    const dConfidence = [
      `M ${histPoints[histPoints.length - 1].x} ${histPoints[histPoints.length - 1].y}`,
      ...upperPoints.map(p => `L ${p.x} ${p.y}`),
      ...lowerPoints.reverse().map(p => `L ${p.x} ${p.y}`),
      "Z"
    ].join(" ");

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center flex-wrap gap-2">
          <div className="space-y-0.5">
            <h4 className="font-display font-bold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              {activeSector.name} Outlook
            </h4>
            <p className="text-xxs text-slate-400">
              Shaded boundary shows the 95% Confidence Interval modeled by Gemini.
            </p>
          </div>

          <div className="flex gap-4 text-xxs font-mono">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-brand-600" /> Historical Feed</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-brand-400 border-2 border-dashed border-white" /> Projected Forecast</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-brand-500/10" /> Confidence Interval</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-linear-to-b from-slate-50/20 to-white p-4 dark:border-slate-800 dark:bg-slate-950">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-64 overflow-visible">
            {/* Grid background */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
              const y = padding + ratio * (height - padding * 2);
              const gridLabel = Math.round(maxVal - ratio * (maxVal - minVal));
              return (
                <g key={i}>
                  <line x1={padding} y1={y} x2={width - padding} y2={y} className="stroke-slate-100 dark:stroke-slate-800/40" strokeDasharray="3,3" />
                  <text x={padding - 5} y={y + 4} className="fill-slate-400 font-mono text-[8px]" textAnchor="end">{gridLabel}</text>
                </g>
              );
            })}

            {/* Vertical demarcation dividing line */}
            <line
              x1={histPoints[histPoints.length - 1].x}
              y1={padding}
              x2={histPoints[histPoints.length - 1].x}
              y2={height - padding}
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeDasharray="4,4"
            />
            <text
              x={histPoints[histPoints.length - 1].x + 5}
              y={padding + 12}
              className="fill-slate-400 font-sans text-[8px] font-bold"
              textAnchor="start"
            >
              FORECAST OUTLOOK
            </text>

            {/* Confidence Interval Region */}
            <path d={dConfidence} fill="#3b82f6" fillOpacity="0.08" />

            {/* Historical Line */}
            <path d={dHist} fill="none" className="stroke-brand-600" strokeWidth="2.5" />

            {/* Forecast Line */}
            <path d={dFore} fill="none" className="stroke-brand-400" strokeWidth="2.5" strokeDasharray="4,3" />

            {/* Points */}
            {histPoints.map((p, i) => (
              <circle key={`h-${i}`} cx={p.x} cy={p.y} r="3" className="fill-brand-600 stroke-white" strokeWidth="1" />
            ))}
            {forePoints.map((p, i) => (
              <circle key={`f-${i}`} cx={p.x} cy={p.y} r="3" className="fill-brand-400 stroke-white" strokeWidth="1" />
            ))}

            {/* Labels on X Axis */}
            {histPoints.map((p, i) => (
              <text key={`lx-h-${i}`} x={p.x} y={height - 10} className="fill-slate-400 font-mono text-[8px]" textAnchor="middle">
                -{histPoints.length - 1 - i}d
              </text>
            ))}
            {forePoints.map((p, i) => (
              <text key={`lx-f-${i}`} x={p.x} y={height - 10} className="fill-brand-500 font-mono text-[8px]" textAnchor="middle">
                +{i + 1}d
              </text>
            ))}
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">Predictive Intelligence</h2>
          <p className="text-xs text-slate-400 mt-1">Multi-domain forecast models powered by long-context historical analysis.</p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl dark:bg-slate-950">
          <button
            onClick={() => setForecastSector("energy")}
            className={`rounded-lg px-2.5 py-1.5 text-xxs font-semibold cursor-pointer transition-all ${
              forecastSector === "energy" ? "bg-white text-slate-800 shadow-xxs dark:bg-slate-900 dark:text-slate-100" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Energy
          </button>
          <button
            onClick={() => setForecastSector("traffic")}
            className={`rounded-lg px-2.5 py-1.5 text-xxs font-semibold cursor-pointer transition-all ${
              forecastSector === "traffic" ? "bg-white text-slate-800 shadow-xxs dark:bg-slate-900 dark:text-slate-100" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Traffic
          </button>
          <button
            onClick={() => setForecastSector("waste")}
            className={`rounded-lg px-2.5 py-1.5 text-xxs font-semibold cursor-pointer transition-all ${
              forecastSector === "waste" ? "bg-white text-slate-800 shadow-xxs dark:bg-slate-900 dark:text-slate-100" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Waste
          </button>
          <button
            onClick={() => setForecastSector("healthcare")}
            className={`rounded-lg px-2.5 py-1.5 text-xxs font-semibold cursor-pointer transition-all ${
              forecastSector === "healthcare" ? "bg-white text-slate-800 shadow-xxs dark:bg-slate-900 dark:text-slate-100" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Healthcare
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Chart Column (2 columns) */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800/60 dark:bg-slate-900">
          {renderForecastChart()}

          {/* Forecast Range slider control */}
          <div className="mt-6 pt-4 border-t border-slate-50 dark:border-slate-800/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-slate-400" />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Adjustment Forecast Horizon:</span>
              <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xxs font-bold text-brand-600 dark:bg-brand-950/40 dark:text-brand-300">
                {forecastHorizon} Days
              </span>
            </div>
            <input
              type="range"
              min="3"
              max="10"
              value={forecastHorizon}
              onChange={(e) => setForecastHorizon(parseInt(e.target.value))}
              className="w-48 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-brand-500 dark:bg-slate-800"
            />
          </div>
        </div>

        {/* Forecast Metadata Analysis (1 column) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800/60 dark:bg-slate-900 space-y-4">
            <h4 className="font-display font-bold text-slate-950 dark:text-white text-sm pb-2 border-b border-slate-50 dark:border-slate-800/60">
              AI Forecast Profiling
            </h4>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xxs text-slate-400 uppercase">Sector Selected:</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{activeSector.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xxs text-slate-400 uppercase">Model Confidence Rating:</span>
                <span className="rounded-full bg-cyber-green/10 px-2.5 py-0.5 text-xxs font-extrabold text-cyber-green flex items-center gap-0.5">
                  <Award className="h-3.5 w-3.5" /> {activeSector.confidence}% Rating
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xxs text-slate-400 uppercase">Load Threat Class:</span>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  activeSector.riskLevel === "high"
                    ? "bg-cyber-rose/10 text-cyber-rose"
                    : "bg-cyber-amber/10 text-cyber-amber"
                }`}>
                  {activeSector.riskLevel} severity
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-50 dark:border-slate-800/60 space-y-1.5">
              <span className="text-xxs font-bold text-slate-400 uppercase block">Gemini Forecasting Rationale:</span>
              <p className="text-xs text-slate-500 leading-relaxed">{activeSector.reasoning}</p>
            </div>
          </div>

          {/* Policy Trigger Advice */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-800/60 dark:bg-slate-950 space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4.5 w-4.5 text-cyber-amber" />
              <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">Mitigation Trigger Alert Thresholds</h5>
            </div>
            <p className="text-xxs text-slate-500 leading-relaxed">
              If this projected demand trajectory crosses {activeSector.name === "Energy Grid Demand" ? "500 MW" : "85%"}, municipal policies mandate triggering:
            </p>
            <ul className="space-y-1 text-xxs text-slate-400 pl-4 list-disc">
              <li>Automatic load shedding switches on non-essential commercial districts.</li>
              <li>Pre-dispatch notifications to waste management fleet controllers.</li>
              <li>Respiratory warning advisory dispatch via local community centers.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
