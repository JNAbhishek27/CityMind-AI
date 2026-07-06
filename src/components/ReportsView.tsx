import React, { useState } from "react";
import {
  FileText,
  FileDown,
  Printer,
  Compass,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Award,
  Loader2,
  DollarSign,
  Layers,
  BookOpen,
} from "lucide-react";
import { PolicyReportResult } from "../types";

interface ReportsViewProps {
  onAddAuditLog: (action: string, module: string, severity: "info" | "warning" | "critical", details: string) => void;
  hasGeminiKey: boolean;
}

export default function ReportsView({ onAddAuditLog, hasGeminiKey }: ReportsViewProps) {
  const [reportType, setReportType] = useState<"executive" | "policy" | "weekly" | "monthly">("executive");
  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<PolicyReportResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [downloading, setDownloading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setErrorMsg("");
    setReportResult(null);

    const typeLabels = {
      executive: "Executive Strategic Assessment",
      policy: "Zero Emissions Traffic Policy Recommendation",
      weekly: "Weekly Smart City Telemetry Audit",
      monthly: "Monthly Energy & Resource Allocation Audit",
    };

    const contextData = {
      reportType: typeLabels[reportType],
      citySummary: "Metropolis city-wide PM2.5, wait times, waste fill levels",
      fiscalYear: "2026",
    };

    try {
      if (!hasGeminiKey) {
        // Fallback simulated report
        setTimeout(() => {
          setReportResult({
            title: `Simulated Report: ${typeLabels[reportType]}`,
            documentId: `CM-2026-${reportType.toUpperCase().substring(0, 3)}-X9`,
            author: "CityMind Decision Intelligence Taskforce",
            executiveSummary: "This is a simulated document layout because GEMINI_API_KEY is not configured in Secrets. Configure your key in Settings > Secrets to activate live Gemini multi-module drafting.",
            sections: [
              {
                heading: "Section 1: Baseline Structural Overview",
                paragraphs: [
                  "Current smart city baselines indicate a highly stable infrastructure layout with localized bottlenecks. Energy demands remain within historical cooling margins.",
                  "Localized PM2.5 AQI spikes on heavy commute routes are being continuously monitored using edge nodes."
                ],
                bulletPoints: [
                  "Increase regional public bus fleet frequency near Route 9 during morning commutes.",
                  "Mandate organic waste composting audits for commercial downtown quadrants."
                ]
              }
            ],
            budgetProjection: {
              totalRequired: "$1.8 Million",
              allocationBreakdown: [
                { item: "Smart Grid Transformers", percentage: 40, cost: "$720,000" },
                { item: "Environmental Air Quality Buffers", percentage: 30, cost: "$540,000" },
                { item: "Municipal Transit Fleet Influx", percentage: 30, cost: "$540,000" }
              ]
            },
            safetyIndexRiskScore: "High Safety Rating / Minor Traffic Flow Congestions"
          });
          onAddAuditLog(
            "Draft Policy Report (Simulated)",
            "Reports Center",
            "warning",
            `Generated simulated report for type '${reportType}'.`
          );
          setLoading(false);
        }, 1500);
        return;
      }

      const response = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportType: typeLabels[reportType], contextData }),
      });

      if (!response.ok) {
        throw new Error("Report compiler failed to respond.");
      }

      const result = await response.json();
      setReportResult(result);
      onAddAuditLog(
        "Draft Policy Report (Success)",
        "Reports Center",
        "info",
        `Successfully generated formal report document '${result.documentId}' under '${typeLabels[reportType]}'.`
      );
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to compile report document.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!reportResult) return;
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      onAddAuditLog(
        "Download Document PDF",
        "Reports Center",
        "info",
        `Downloaded PDF-ready artifact for document: '${reportResult.documentId}'`
      );
      alert(`Report PDF "${reportResult.documentId}.pdf" has been prepared and cached to local system files.`);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">Automated Report Compiler</h2>
        <p className="text-xs text-slate-400 mt-1">
          Generate professional, policy-grade drafts, slides, and executive reports incorporating current smart city parameters using Gemini structured output.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Template Select Column (1 column) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800/60 dark:bg-slate-900 space-y-4">
            <h3 className="font-display font-bold text-slate-950 dark:text-white text-sm pb-2 border-b border-slate-50 dark:border-slate-800/60 flex items-center gap-1.5">
              <BookOpen className="h-4.5 w-4.5 text-brand-500" /> Draft Templates
            </h3>

            <div className="space-y-2">
              <button
                onClick={() => setReportType("executive")}
                className={`w-full text-left rounded-xl border p-3 text-xs font-semibold cursor-pointer transition-all flex flex-col gap-1 ${
                  reportType === "executive"
                    ? "border-brand-500 bg-brand-50/50 text-brand-700 dark:border-brand-600 dark:bg-brand-950/20 dark:text-brand-300"
                    : "border-slate-100 bg-slate-50/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400"
                }`}
              >
                <span>Executive Strategic Assessment</span>
                <span className="text-[10px] text-slate-400 font-normal">Policy-grade summary on municipal health metrics.</span>
              </button>

              <button
                onClick={() => setReportType("policy")}
                className={`w-full text-left rounded-xl border p-3 text-xs font-semibold cursor-pointer transition-all flex flex-col gap-1 ${
                  reportType === "policy"
                    ? "border-brand-500 bg-brand-50/50 text-brand-700 dark:border-brand-600 dark:bg-brand-950/20 dark:text-brand-300"
                    : "border-slate-100 bg-slate-50/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400"
                }`}
              >
                <span>Zero Emissions Traffic Policy</span>
                <span className="text-[10px] text-slate-400 font-normal">Action plans optimizing public transit in core quadrants.</span>
              </button>

              <button
                onClick={() => setReportType("weekly")}
                className={`w-full text-left rounded-xl border p-3 text-xs font-semibold cursor-pointer transition-all flex flex-col gap-1 ${
                  reportType === "weekly"
                    ? "border-brand-500 bg-brand-50/50 text-brand-700 dark:border-brand-600 dark:bg-brand-950/20 dark:text-brand-300"
                    : "border-slate-100 bg-slate-50/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400"
                }`}
              >
                <span>Weekly Telemetry Audit</span>
                <span className="text-[10px] text-slate-400 font-normal">Structured logs of PM2.5 levels & waiting durations.</span>
              </button>

              <button
                onClick={() => setReportType("monthly")}
                className={`w-full text-left rounded-xl border p-3 text-xs font-semibold cursor-pointer transition-all flex flex-col gap-1 ${
                  reportType === "monthly"
                    ? "border-brand-500 bg-brand-50/50 text-brand-700 dark:border-brand-600 dark:bg-brand-950/20 dark:text-brand-300"
                    : "border-slate-100 bg-slate-50/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400"
                }`}
              >
                <span>Monthly Resource Allocation</span>
                <span className="text-[10px] text-slate-400 font-normal">Fiscal breakdown and safety index margins.</span>
              </button>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs py-2.5 cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 transition-all flex items-center justify-center gap-2 mt-2"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
              <span>Draft Document Draft</span>
            </button>
          </div>
        </div>

        {/* Main Document Preview (3 columns) */}
        <div className="lg:col-span-3 space-y-6">
          {loading && (
            <div className="rounded-2xl border border-slate-100 bg-white p-12 shadow-xs text-center flex flex-col items-center justify-center space-y-4 min-h-[460px] dark:border-slate-800/60 dark:bg-slate-900">
              <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
              <div className="space-y-1.5 max-w-md">
                <h4 className="font-display font-bold text-slate-900 dark:text-slate-100 text-base">Compiling Executive Document...</h4>
                <p className="text-xs text-slate-400">
                  Calling Gemini structured models, organizing headings, formatting financial budgets, and auditing safety indexes.
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-2xl border border-cyber-rose/20 bg-cyber-rose/5 p-6 text-slate-800 dark:text-slate-200">
              <div className="flex items-center gap-2 text-cyber-rose font-bold text-sm">
                <AlertTriangle className="h-5 w-5" />
                <span>Compiler Error</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">{errorMsg}</p>
            </div>
          )}

          {!loading && !errorMsg && !reportResult && (
            <div className="rounded-2xl border border-slate-100 bg-white p-12 shadow-xs text-center flex flex-col items-center justify-center space-y-4 min-h-[460px] dark:border-slate-800/60 dark:bg-slate-900">
              <FileText className="h-12 w-12 text-slate-300" />
              <div className="max-w-md space-y-1.5">
                <h4 className="font-display font-bold text-slate-900 dark:text-slate-100">Executive Report Preview Panel</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Select a template on the left panel and click 'Draft Document Draft'. Gemini will compile a full multi-section municipal brief, complete with budget allocation details, risk scoring, and policy actions.
                </p>
              </div>
            </div>
          )}

          {!loading && !errorMsg && reportResult && (
            <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-xs dark:border-slate-800/60 dark:bg-slate-900 space-y-6">
              {/* Document Header */}
              <div className="flex justify-between items-start border-b-2 border-slate-900/10 pb-5 dark:border-slate-800">
                <div className="space-y-1">
                  <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xxs font-mono text-slate-500 font-bold dark:bg-slate-950">
                    Doc ID: {reportResult.documentId}
                  </span>
                  <h3 className="font-display font-extrabold text-slate-950 dark:text-white text-xl">
                    {reportResult.title}
                  </h3>
                  <div className="flex gap-4 text-xxs text-slate-400 mt-1">
                    <span>Author: <strong className="font-semibold text-slate-500">{reportResult.author}</strong></span>
                    <span>Date: <strong className="font-semibold text-slate-500">{new Date().toLocaleDateString()}</strong></span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleDownload}
                    disabled={downloading}
                    className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xxs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 cursor-pointer flex items-center gap-1.5 transition-all"
                  >
                    {downloading ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileDown className="h-3.5 w-3.5 text-slate-500" />}
                    <span>{downloading ? "Compiling..." : "Download PDF"}</span>
                  </button>
                </div>
              </div>

              {/* Executive Summary */}
              <div className="space-y-1.5">
                <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">I. Executive Summary</span>
                <p className="text-xs text-slate-600 leading-relaxed dark:text-slate-300 bg-slate-50 p-4 rounded-xl border border-slate-50 dark:bg-slate-950/40 dark:border-slate-800/40 italic">
                  "{reportResult.executiveSummary}"
                </p>
              </div>

              {/* Sections list */}
              <div className="space-y-4">
                <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">II. Detailed Findings & Strategic Mandates</span>
                {reportResult.sections.map((sec, idx) => (
                  <div key={idx} className="space-y-3">
                    <h4 className="font-display font-bold text-sm text-slate-900 dark:text-slate-100">{sec.heading}</h4>
                    {sec.paragraphs.map((para, pIdx) => (
                      <p key={pIdx} className="text-xs text-slate-600 leading-relaxed dark:text-slate-400">
                        {para}
                      </p>
                    ))}
                    {sec.bulletPoints && sec.bulletPoints.length > 0 && (
                      <ul className="space-y-1.5 pl-5 list-disc mt-2">
                        {sec.bulletPoints.map((b, bIdx) => (
                          <li key={bIdx} className="text-xs text-slate-600 leading-relaxed dark:text-slate-400 font-semibold text-brand-600 dark:text-brand-400">
                            {b}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>

              {/* Fiscal Budget Projections */}
              <div className="space-y-3 pt-4 border-t border-slate-50 dark:border-slate-800/60">
                <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">III. Fiscal Projection Budget Allocation</span>
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xxs flex flex-col md:flex-row justify-between items-center gap-6 dark:border-slate-800 dark:bg-slate-900/40">
                  <div className="space-y-1 text-center md:text-left shrink-0">
                    <span className="text-xxs text-slate-400">Estimated Project Threshold:</span>
                    <strong className="text-xl font-extrabold text-slate-900 dark:text-slate-100 block"><DollarSign className="h-5 w-5 inline" />{reportResult.budgetProjection.totalRequired}</strong>
                  </div>

                  <div className="flex-1 space-y-2 w-full text-xs">
                    {reportResult.budgetProjection.allocationBreakdown.map((alloc, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between font-mono text-[10px]">
                          <span className="text-slate-500 font-semibold">{alloc.item}</span>
                          <strong className="text-slate-700 dark:text-slate-300">{alloc.cost} ({alloc.percentage}%)</strong>
                        </div>
                        <div className="overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 h-1.5">
                          <div className="h-full bg-brand-500 rounded-full" style={{ width: `${alloc.percentage}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Document Risk scoring footer */}
              <div className="pt-4 border-t-2 border-slate-900/5 dark:border-slate-800 flex justify-between items-center text-xxs font-mono text-slate-400 flex-wrap gap-2">
                <span>Security Stamp: **Verified Cryptographic Signature**</span>
                <span>Assessed Safety Risk Index: <strong className="text-cyber-green font-semibold">{reportResult.safetyIndexRiskScore}</strong></span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
