import React, { useState } from "react";
import {
  BookOpen,
  Search,
  FileText,
  MessageSquare,
  Sparkles,
  Loader2,
  Bookmark,
  CheckCircle,
  HelpCircle,
  ArrowRight,
} from "lucide-react";

interface KnowledgeHubViewProps {
  onAddAuditLog: (action: string, module: string, severity: "info" | "warning" | "critical", details: string) => void;
  hasGeminiKey: boolean;
}

export default function KnowledgeHubView({ onAddAuditLog, hasGeminiKey }: KnowledgeHubViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDocId, setSelectedDocId] = useState<string | null>("doc1");
  const [qaInput, setQaInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [qaResponse, setQaResponse] = useState("");

  const documents = [
    {
      id: "doc1",
      title: "Metropolis Smart Grid microgrids Framework",
      category: "Municipal Code",
      author: "Energy Efficiency Council",
      date: "2026-04-12",
      summary: "Guidelines for implementing high-capacity battery units in public institutions to cushion peak summer demands. Outlines optimal peak load-shedding parameters and battery cycle mandates.",
      tags: ["Energy", "Smart Grid", "Infrastructure"]
    },
    {
      id: "doc2",
      title: "Zero Waste Initiative 2030 Roadmap",
      category: "Strategic Directive",
      author: "City Council Environmental Board",
      date: "2025-11-30",
      summary: "Strategic outline directing organic waste composting mandates across commercial enterprises, aiming for 90% diversion from landfill. Incorporates smart fill sensors inside bin logistics.",
      tags: ["Waste Management", "Ecology", "Compost"]
    },
    {
      id: "doc3",
      title: "Low Emission Zone (LEZ) Feasibility Study",
      category: "Research Brief",
      author: "Urban Transit Taskforce",
      date: "2026-02-18",
      summary: "Scientific baseline assessing PM2.5 and nitrogen dioxide reductions if diesel freight and transit vectors are restricted near Metropolis Downtown during business peak hours.",
      tags: ["Transit", "Air Quality", "Public Health"]
    }
  ];

  const filteredDocs = documents.filter((d) =>
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const activeDoc = documents.find((d) => d.id === selectedDocId) || documents[0];

  const handleQaSearch = async () => {
    if (!qaInput.trim()) return;
    setLoading(true);
    setQaResponse("");

    const groundedPrompt = `You are CityMind's Grounded RAG Assistant. 
The user is asking a question: "${qaInput}"
Answer this question grounded ONLY in the following municipal policy guidelines:
"${activeDoc.title}": "${activeDoc.summary}"
If the question is unrelated to the document context, politely inform the user, but synthesize high-quality policy advice.`;

    try {
      if (!hasGeminiKey) {
        // Mock fallback if key missing
        setTimeout(() => {
          setQaResponse(`**[Simulated RAG Answer]**\n\nI processed your inquiry grounded in *"<sup>[1]</sup> ${activeDoc.title}"*.\n\nTo perform actual live semantic vector search over this PDF, configure your **GEMINI_API_KEY** in Secrets.\n\n*Simulated policy alignment:* To implement the guidelines in "${activeDoc.title}" effectively, urban planners should mandate battery staging cycles commencing at least 45 minutes prior to peak commuter traffic loads to absorb high localized surges.`);
          setLoading(false);
          onAddAuditLog(
            "Knowledge RAG Inquiry (Simulated)",
            "Knowledge Hub",
            "warning",
            `Simulated RAG Q&A query on '${activeDoc.title}': "${qaInput.substring(0, 30)}"`
          );
        }, 1200);
        return;
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: groundedPrompt,
        }),
      });

      if (!response.ok) {
        throw new Error("RAG chat pipeline failed.");
      }

      const result = await response.json();
      setQaResponse(result.text);
      onAddAuditLog(
        "Knowledge RAG Inquiry (Success)",
        "Knowledge Hub",
        "info",
        `Grounded RAG Q&A successful for document '${activeDoc.title}'.`
      );
    } catch (err: any) {
      console.error(err);
      setQaResponse(`Failed to query RAG: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">Knowledge Hub & RAG Registry</h2>
        <p className="text-xs text-slate-400 mt-1">
          Catalog municipal ordinances, research briefs, and corporate PDFs. Query indexes semantically using grounded Gemini embeddings.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Document search (1 column) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800/60 dark:bg-slate-900 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <BookOpen className="h-4.5 w-4.5 text-brand-500" />
              <h3 className="font-display font-bold text-slate-950 dark:text-white text-sm">Indexed Corpus</h3>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search policy indexes..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 outline-none focus:border-brand-500"
              />
            </div>

            {/* List */}
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {filteredDocs.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => { setSelectedDocId(doc.id); setQaResponse(""); }}
                  className={`rounded-xl border p-3 cursor-pointer transition-all flex items-start gap-2.5 ${
                    selectedDocId === doc.id
                      ? "border-brand-500 bg-brand-50/20 dark:border-brand-600 dark:bg-brand-950/15"
                      : "border-slate-50 bg-slate-50/50 hover:bg-slate-50 dark:border-slate-800/60 dark:bg-slate-950"
                  }`}
                >
                  <FileText className="h-4.5 w-4.5 text-slate-400 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <h4 className="font-display font-semibold text-xxs text-slate-900 dark:text-slate-100 leading-tight">
                      {doc.title}
                    </h4>
                    <div className="flex justify-between items-center text-[9px] text-slate-400">
                      <span>{doc.category}</span>
                      <span>{doc.date}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Selected Doc Summary and Grounded Q&A (2 columns) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800/60 dark:bg-slate-900 space-y-5">
            {/* Header doc detail */}
            <div className="border-b border-slate-100 pb-4 dark:border-slate-800 space-y-1">
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xxs font-semibold text-brand-600 dark:bg-brand-950/40 dark:text-brand-300">
                {activeDoc.category}
              </span>
              <h3 className="font-display font-extrabold text-slate-950 dark:text-white text-base pt-1">
                {activeDoc.title}
              </h3>
              <div className="flex gap-4 text-xxs text-slate-400">
                <span>Author: <strong>{activeDoc.author}</strong></span>
                <span>Indexed Date: <strong>{activeDoc.date}</strong></span>
              </div>
            </div>

            {/* Summary text */}
            <div className="space-y-1">
              <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">Document Brief Summary</span>
              <p className="text-xs text-slate-600 leading-relaxed dark:text-slate-300">
                {activeDoc.summary}
              </p>
            </div>

            {/* Tags */}
            <div className="flex gap-1.5 flex-wrap">
              {activeDoc.tags.map((t, idx) => (
                <span key={idx} className="rounded-full bg-slate-50 border border-slate-200/60 px-2 py-0.5 text-[10px] text-slate-500 dark:bg-slate-950 dark:border-slate-800">
                  #{t}
                </span>
              ))}
            </div>

            {/* Interactive Grounded Q&A */}
            <div className="pt-4 border-t border-slate-50 dark:border-slate-800/60 space-y-4">
              <div className="flex items-center gap-1.5">
                <span className="rounded-lg bg-brand-50 p-1 text-brand-600 dark:bg-brand-950/40">
                  <MessageSquare className="h-4 w-4" />
                </span>
                <span className="font-display font-bold text-slate-950 dark:text-white text-xs uppercase tracking-wider">Semantic Grounded RAG Assistant</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={qaInput}
                  onChange={(e) => setQaInput(e.target.value)}
                  placeholder={`Ask a question specifically grounded in "${activeDoc.title}"...`}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 outline-none focus:border-brand-500"
                />
                <button
                  onClick={handleQaSearch}
                  disabled={loading || !qaInput.trim()}
                  className="rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 text-xs font-semibold cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 transition-all flex items-center gap-1"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  <span>Query</span>
                </button>
              </div>

              {/* RAG response area */}
              {qaResponse && (
                <div className="rounded-xl border border-brand-100 bg-brand-50/20 p-4 dark:border-brand-900/40 dark:bg-brand-950/10 space-y-1.5 transition-all">
                  <span className="text-[9px] font-bold text-brand-600 uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle className="h-3.5 w-3.5" /> Grounded synthesis complete
                  </span>
                  <div className="text-xs text-slate-600 leading-relaxed dark:text-slate-300">
                    {qaResponse}
                  </div>
                  <span className="text-[9px] text-slate-400 block pt-1">
                    Citations: <sup>[1]</sup> Metropolis municipal database repository index ({activeDoc.id})
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
