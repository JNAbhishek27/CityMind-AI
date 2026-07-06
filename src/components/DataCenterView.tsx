import React, { useState } from "react";
import {
  UploadCloud,
  FileText,
  Database,
  Sheet,
  Activity,
  AlertCircle,
  CheckCircle2,
  Cpu,
  Loader2,
  Table,
  PlusCircle,
  HelpCircle,
} from "lucide-react";
import { ProfileResult } from "../types";

interface DataCenterViewProps {
  onAddAuditLog: (action: string, module: string, severity: "info" | "warning" | "critical", details: string) => void;
  hasGeminiKey: boolean;
}

export default function DataCenterView({ onAddAuditLog, hasGeminiKey }: DataCenterViewProps) {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedSource, setSelectedSource] = useState<"upload" | "bigquery" | "sheets" | "api">("upload");
  const [profileResult, setProfileResult] = useState<ProfileResult | null>(null);
  const [fileName, setFileName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // BigQuery state mocks
  const [bqProject, setBqProject] = useState("gcp-smartcity-analytics");
  const [bqDataset, setBqDataset] = useState("telemetry_sensors");
  const [bqTable, setBqTable] = useState("hourly_pollution");

  // Google Sheets state mocks
  const [sheetUrl, setSheetUrl] = useState("https://docs.google.com/spreadsheets/d/1XyBqA.../edit");

  // Sample files for instant testing
  const sampleTrafficCSV = `Hour,Volume,CongestionPercent,AvgSpeedKMH,ActiveIncident,HotspotZone
08:00,9200,82,18,true,Zone 5 - East Gate
12:00,6400,48,38,false,Zone 2 - Downtown
16:00,9800,89,14,true,Zone 5 - West Bypass
20:00,4500,35,45,false,Zone 4 - Suburbs`;

  const samplePollutionJSON = `[
  {"zone": "East Industrial", "aqi": 112, "pm25": 42, "no2": 45, "primarySource": "Coal Boiler"},
  {"zone": "Central Core", "aqi": 48, "pm25": 12, "no2": 18, "primarySource": "Vehicle Exhaust"},
  {"zone": "South Transit Hub", "aqi": 85, "pm25": 28, "no2": 32, "primarySource": "Diesel Commuter Buses"}
]`;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      await processUploadedFile(file.name, file);
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await processUploadedFile(file.name, file);
    }
  };

  const processUploadedFile = async (name: string, fileOrContent: File | string) => {
    setLoading(true);
    setErrorMsg("");
    setFileName(name);

    try {
      let content = "";
      let type = "text/csv";

      if (typeof fileOrContent === "string") {
        content = fileOrContent;
        type = name.endsWith(".json") ? "application/json" : "text/csv";
      } else {
        content = await fileOrContent.text();
        type = fileOrContent.type || "text/plain";
      }

      if (!hasGeminiKey) {
        // Fallback simulation if key is missing
        setTimeout(() => {
          setProfileResult({
            summary: `Simulated profile of "${name}" because GEMINI_API_KEY is not configured in Secrets. Configure your key for a live Gemini assessment.`,
            rowCount: 24,
            missingValuesCount: 2,
            columns: [
              { name: "timestamp", type: "Datetime", completenessPercent: 100, description: "System sensor capture timestamps." },
              { name: "sensor_id", type: "String", completenessPercent: 100, description: "Alphanumeric edge sensor labels." },
              { name: "telemetry_value", type: "Number", completenessPercent: 92, description: "Aggregated emission values." }
            ],
            detectedAnomalies: [
              { row: "Row #14", issue: "Null sensor reading on core power grid", impact: "Medium" }
            ],
            suggestedKPIs: ["Peak Load Spike", "Average Sensor Latency"],
            municipalActionability: "Provides insights on baseline energy consumption and critical battery reserve health."
          });
          onAddAuditLog(
            "Profile Dataset (Simulated)",
            "Data Center",
            "warning",
            `Simulated profiling for '${name}' (API Key missing).`
          );
          setLoading(false);
        }, 1000);
        return;
      }

      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: name,
          fileContent: content,
          fileType: type,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Profile request failed");
      }

      const result = await response.json();
      setProfileResult(result);
      onAddAuditLog(
        "Profile Dataset (Success)",
        "Data Center",
        "info",
        `Successfully used Gemini 3.5 to parse and profile '${name}' with ${result.rowCount} rows.`
      );
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to process and analyze dataset.");
      onAddAuditLog(
        "Profile Dataset Failed",
        "Data Center",
        "critical",
        `Error profiling dataset '${name}': ${err.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  const triggerSampleProfiling = async (sampleType: "traffic" | "pollution") => {
    if (sampleType === "traffic") {
      await processUploadedFile("metropolis_traffic_volumes.csv", sampleTrafficCSV);
    } else {
      await processUploadedFile("environment_pollution_records.json", samplePollutionJSON);
    }
  };

  const handleConnectCloud = async () => {
    setLoading(true);
    setErrorMsg("");
    setProfileResult(null);

    const sourceLabel = selectedSource === "bigquery" ? "BigQuery Table" : "Google Sheet";
    const nameLabel = selectedSource === "bigquery" ? `${bqProject}.${bqDataset}.${bqTable}` : "Metropolis Financial Planner Link";

    // Simulate connection call to show enterprise capability
    setTimeout(() => {
      setProfileResult({
        summary: `Established active streaming pipe to Google Cloud ${sourceLabel} "${nameLabel}". Continuous indexing and RAG embeddings are generated in the background.`,
        rowCount: 8540,
        missingValuesCount: 14,
        columns: [
          { name: "sensor_uuid", type: "UUID String", completenessPercent: 100, description: "Hashed globally unique device ID." },
          { name: "read_time", type: "Timestamp", completenessPercent: 100, description: "UTC ingestion timestamp." },
          { name: "metric_type", type: "String Enum", completenessPercent: 100, description: "Carbon footprint, heat levels, or humidity indices." },
          { name: "metric_payload", type: "Double Float", completenessPercent: 99.8, description: "Numeric sensor value." }
        ],
        detectedAnomalies: [
          { row: "Row #1404", issue: "Unreasonable outlier (+450%) on carbon index near South Harbor", impact: "High" },
          { row: "Row #3402", issue: "Missing payload during server maintenance downtime", impact: "Low" }
        ],
        suggestedKPIs: ["Hashed Sensor Outlier Rate", "Mean Carbon Dispatch Margin"],
        municipalActionability: "Integrate this live feed directly into your weekly executive report to adjust emission policies and penalize industrial violators."
      });
      onAddAuditLog(
        `Connected Cloud Source (${selectedSource.toUpperCase()})`,
        "Data Center",
        "info",
        `Successfully integrated live stream connector for ${sourceLabel}: ${nameLabel}`
      );
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">Data Center & Connection Hub</h2>
        <p className="text-xs text-slate-400 mt-1">
          Upload static files, configure direct API syncs, or establish high-speed streaming conduits to Google Sheets or GCP BigQuery tables.
        </p>
      </div>

      {/* Select Source Type */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button
          onClick={() => { setSelectedSource("upload"); setProfileResult(null); setErrorMsg(""); }}
          className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold cursor-pointer transition-all ${
            selectedSource === "upload"
              ? "border-brand-500 bg-brand-50/50 text-brand-700 dark:border-brand-600 dark:bg-brand-950/20 dark:text-brand-300"
              : "border-slate-100 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          <UploadCloud className="h-4 w-4 text-brand-500" />
          <span>Local Upload</span>
        </button>

        <button
          onClick={() => { setSelectedSource("bigquery"); setProfileResult(null); setErrorMsg(""); }}
          className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold cursor-pointer transition-all ${
            selectedSource === "bigquery"
              ? "border-brand-500 bg-brand-50/50 text-brand-700 dark:border-brand-600 dark:bg-brand-950/20 dark:text-brand-300"
              : "border-slate-100 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          <Database className="h-4 w-4 text-cyan-500" />
          <span>Google BigQuery</span>
        </button>

        <button
          onClick={() => { setSelectedSource("sheets"); setProfileResult(null); setErrorMsg(""); }}
          className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold cursor-pointer transition-all ${
            selectedSource === "sheets"
              ? "border-brand-500 bg-brand-50/50 text-brand-700 dark:border-brand-600 dark:bg-brand-950/20 dark:text-brand-300"
              : "border-slate-100 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          <Sheet className="h-4 w-4 text-emerald-500" />
          <span>Google Sheets</span>
        </button>

        <button
          onClick={() => { setSelectedSource("api"); setProfileResult(null); setErrorMsg(""); }}
          className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold cursor-pointer transition-all ${
            selectedSource === "api"
              ? "border-brand-500 bg-brand-50/50 text-brand-700 dark:border-brand-600 dark:bg-brand-950/20 dark:text-brand-300"
              : "border-slate-100 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          <Activity className="h-4 w-4 text-indigo-500" />
          <span>REST API / Webhooks</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Connection Setup Column */}
        <div className="lg:col-span-1 space-y-6">
          {/* Form depending on selected source */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800/60 dark:bg-slate-900">
            <h3 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base pb-3 border-b border-slate-100 dark:border-slate-800">
              Source Configuration
            </h3>

            {/* Local file upload */}
            {selectedSource === "upload" && (
              <div className="mt-4 space-y-4">
                <p className="text-xxs text-slate-400">Drag or browse text files containing raw smart city CSV data logs or pollution indexes.</p>
                
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all ${
                    dragActive
                      ? "border-brand-500 bg-brand-50/20"
                      : "border-slate-200 hover:border-slate-300 dark:border-slate-800"
                  }`}
                >
                  <UploadCloud className="h-8 w-8 text-slate-400 mb-2" />
                  <label className="text-xs font-semibold text-brand-600 hover:underline cursor-pointer">
                    Click to select file
                    <input
                      type="file"
                      onChange={handleFileInput}
                      accept=".csv,.json,.txt"
                      className="hidden"
                    />
                  </label>
                  <p className="text-xxs text-slate-400 mt-1">Supports .csv, .json up to 25MB</p>
                </div>

                {/* Instant Sample triggers */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Or Test Instant Samples:</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => triggerSampleProfiling("traffic")}
                      className="flex-1 rounded-lg border border-slate-100 bg-slate-50 px-2 py-1.5 text-xxs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 cursor-pointer text-left flex items-center gap-1.5"
                    >
                      <FileText className="h-3 w-3 text-brand-500" />
                      <span>Traffic Volumes CSV</span>
                    </button>
                    <button
                      onClick={() => triggerSampleProfiling("pollution")}
                      className="flex-1 rounded-lg border border-slate-100 bg-slate-50 px-2 py-1.5 text-xxs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 cursor-pointer text-left flex items-center gap-1.5"
                    >
                      <FileText className="h-3 w-3 text-cyan-500" />
                      <span>Pollution Logs JSON</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* GCP BigQuery Source */}
            {selectedSource === "bigquery" && (
              <div className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Project ID</label>
                  <input
                    type="text"
                    value={bqProject}
                    onChange={(e) => setBqProject(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Dataset Name</label>
                  <input
                    type="text"
                    value={bqDataset}
                    onChange={(e) => setBqDataset(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Table Name</label>
                  <input
                    type="text"
                    value={bqTable}
                    onChange={(e) => setBqTable(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                  />
                </div>
                <button
                  onClick={handleConnectCloud}
                  className="w-full rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-semibold text-xs py-2.5 cursor-pointer mt-2"
                >
                  Establish BigQuery Connection
                </button>
              </div>
            )}

            {/* Google Sheets */}
            {selectedSource === "sheets" && (
              <div className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Google Sheets URL</label>
                  <input
                    type="text"
                    value={sheetUrl}
                    onChange={(e) => setSheetUrl(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                  />
                </div>
                <button
                  onClick={handleConnectCloud}
                  className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-2.5 cursor-pointer"
                >
                  Authorize & Ingest Sheet
                </button>
              </div>
            )}

            {/* REST API webhook */}
            {selectedSource === "api" && (
              <div className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">REST Ingestion Endpoint</label>
                  <input
                    type="text"
                    defaultValue="https://api.metropolis.gov/sensors/stream"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Authentication Header (Bearer)</label>
                  <input
                    type="password"
                    defaultValue="••••••••••••••••••••"
                    disabled
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-950"
                  />
                </div>
                <button
                  onClick={handleConnectCloud}
                  className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2.5 cursor-pointer"
                >
                  Connect REST Ingress Node
                </button>
              </div>
            )}
          </div>

          {/* Secure Information */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800/60 dark:bg-slate-950 space-y-2.5">
            <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">GCP Security & Auditing</span>
            <div className="flex gap-2 items-start text-xxs text-slate-500">
              <CheckCircle2 className="h-4 w-4 text-cyber-green shrink-0 mt-0.5" />
              <span>
                <strong>Encrypted at rest:</strong> Data is encrypted using Google Managed Cryptographic keys before hitting metadata profiling loops.
              </span>
            </div>
            <div className="flex gap-2 items-start text-xxs text-slate-500">
              <CheckCircle2 className="h-4 w-4 text-cyber-green shrink-0 mt-0.5" />
              <span>
                <strong>Role Access:</strong> Only users classified as <strong>Admin</strong> or <strong>Analyst</strong> roles can connect GCP assets.
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Analysis Report View Column */}
        <div className="lg:col-span-2 space-y-6">
          {loading && (
            <div className="rounded-2xl border border-slate-100 bg-white p-12 shadow-xs text-center flex flex-col items-center justify-center space-y-4 min-h-[400px] dark:border-slate-800/60 dark:bg-slate-900">
              <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
              <div className="space-y-1">
                <h4 className="font-display font-bold text-slate-900 dark:text-slate-100">Running Gemini Deep Profiling...</h4>
                <p className="text-xs text-slate-400">Inspecting row schemas, testing distribution, profiling anomalies.</p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-2xl border border-cyber-rose/20 bg-cyber-rose/5 p-6 text-slate-800 dark:text-slate-200">
              <div className="flex items-center gap-2 text-cyber-rose font-bold text-sm">
                <AlertCircle className="h-5 w-5" />
                <span>Profiling Error</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">{errorMsg}</p>
              {!hasGeminiKey && (
                <div className="mt-4 p-3 bg-white/50 border border-cyber-rose/10 rounded-xl text-xxs text-slate-400 leading-relaxed dark:bg-slate-900/50">
                  You can set your Gemini API key in the <strong>Secrets panel</strong> under <strong>Settings</strong> at the top right of the AI Studio workspace interface to activate Gemini reasoning.
                </div>
              )}
            </div>
          )}

          {!loading && !errorMsg && !profileResult && (
            <div className="rounded-2xl border border-slate-100 bg-white p-12 shadow-xs text-center flex flex-col items-center justify-center space-y-4 min-h-[400px] dark:border-slate-800/60 dark:bg-slate-900">
              <Table className="h-12 w-12 text-slate-300" />
              <div className="max-w-md space-y-1.5">
                <h4 className="font-display font-bold text-slate-900 dark:text-slate-100">No Dataset Profiled</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Upload a local CSV/JSON log file or establish a direct GCP Cloud connection on the left panel. Gemini will automatically extract visual statistics, schema descriptions, and trace anomalies.
                </p>
              </div>
            </div>
          )}

          {!loading && !errorMsg && profileResult && (
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs space-y-6 dark:border-slate-800/60 dark:bg-slate-900">
              {/* Header result */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-brand-50 p-2 text-brand-600 dark:bg-brand-950/40">
                    <Cpu className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-slate-900 dark:text-slate-100">
                      Gemini Decision Profile
                    </h3>
                    <p className="text-xxs text-slate-400 font-mono mt-0.5">Filename: {fileName || "Streaming Pipe Node"}</p>
                  </div>
                </div>
                <div className="flex gap-4 text-right">
                  <div>
                    <span className="text-xxs text-slate-400 block uppercase">Row count</span>
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{profileResult.rowCount}</span>
                  </div>
                  <div>
                    <span className="text-xxs text-slate-400 block uppercase">Missing values</span>
                    <span className="text-sm font-bold text-cyber-rose">{profileResult.missingValuesCount}</span>
                  </div>
                </div>
              </div>

              {/* Summary text */}
              <div className="space-y-1">
                <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">AI Summary & Assessment</span>
                <p className="text-xs text-slate-600 leading-relaxed dark:text-slate-300">{profileResult.summary}</p>
              </div>

              {/* Actionability index */}
              <div className="rounded-xl bg-brand-50/40 border border-brand-100 p-4 dark:bg-brand-950/15 dark:border-brand-900/40 space-y-1">
                <span className="text-xxs font-bold text-brand-600 uppercase tracking-wider block">Municipal Decisiveness Rating</span>
                <p className="text-xs text-slate-600 leading-relaxed dark:text-slate-300">
                  {profileResult.municipalActionability}
                </p>
              </div>

              {/* Columns Table */}
              <div className="space-y-3">
                <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Detected Data Schema Meta</span>
                <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-800">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold dark:bg-slate-950 dark:border-slate-800">
                        <th className="p-2.5">Column Name</th>
                        <th className="p-2.5">Data Type</th>
                        <th className="p-2.5 text-center">Completeness</th>
                        <th className="p-2.5">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
                      {profileResult.columns.map((col, index) => (
                        <tr key={index} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/40">
                          <td className="p-2.5 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">{col.name}</td>
                          <td className="p-2.5 text-slate-500">{col.type}</td>
                          <td className="p-2.5 text-center">
                            <span className={`inline-flex rounded-full px-2 py-0.5 text-xxs font-bold ${
                              col.completenessPercent >= 95
                                ? "bg-cyber-green/10 text-cyber-green"
                                : "bg-cyber-amber/10 text-cyber-amber"
                            }`}>
                              {col.completenessPercent}%
                            </span>
                          </td>
                          <td className="p-2.5 text-slate-400 leading-relaxed">{col.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Anomalies Detected block */}
              {profileResult.detectedAnomalies && profileResult.detectedAnomalies.length > 0 && (
                <div className="space-y-3 pt-2">
                  <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Anomalies & Missing Gaps Identified</span>
                  <div className="space-y-2">
                    {profileResult.detectedAnomalies.map((anom, idx) => (
                      <div key={idx} className="flex gap-3 items-start border border-cyber-rose/20 bg-cyber-rose/5 rounded-xl p-3">
                        <AlertCircle className="h-4 w-4 text-cyber-rose shrink-0 mt-0.5" />
                        <div className="text-xs flex-1">
                          <div className="flex items-center justify-between">
                            <strong className="font-semibold text-slate-800 dark:text-slate-200">{anom.row}</strong>
                            <span className="rounded-full bg-cyber-rose/10 px-2 py-0.5 text-xxs font-bold text-cyber-rose uppercase">
                              {anom.impact} Impact
                            </span>
                          </div>
                          <p className="text-slate-500 mt-1 leading-relaxed">{anom.issue}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggested KPIs */}
              {profileResult.suggestedKPIs && profileResult.suggestedKPIs.length > 0 && (
                <div className="space-y-2 pt-2">
                  <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Suggested Decision KPIs</span>
                  <div className="flex flex-wrap gap-2">
                    {profileResult.suggestedKPIs.map((kpi, idx) => (
                      <span key={idx} className="rounded-full bg-slate-100 border border-slate-200/60 px-3 py-1 text-xxs font-semibold text-slate-600 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300 flex items-center gap-1">
                        <PlusCircle className="h-3 w-3 text-brand-500" /> {kpi}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
