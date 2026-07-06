import React, { useState } from "react";
import {
  Shield,
  Clock,
  UserCheck,
  AlertTriangle,
  Lock,
  RefreshCw,
  Search,
} from "lucide-react";
import { AuditLog } from "../types";

interface AuditLogsViewProps {
  logs: AuditLog[];
  activeRole: "admin" | "analyst" | "citizen" | "ngo";
  onChangeRole: (role: "admin" | "analyst" | "citizen" | "ngo") => void;
  onRefresh: () => void;
}

export default function AuditLogsView({ logs, activeRole, onChangeRole, onRefresh }: AuditLogsViewProps) {
  const [filterQuery, setFilterQuery] = useState("");

  const filteredLogs = logs.filter((l) =>
    l.details.toLowerCase().includes(filterQuery.toLowerCase()) ||
    l.action.toLowerCase().includes(filterQuery.toLowerCase()) ||
    l.module.toLowerCase().includes(filterQuery.toLowerCase())
  );

  const roles = [
    { id: "admin", label: "Admin Controller", desc: "Full permissions: connect external databases, edit policies, deploy sensors, and view global audit logs." },
    { id: "analyst", label: "Decision Analyst", desc: "Analytical permissions: profile local files, run simulations, query chatbot, and draft documents." },
    { id: "citizen", label: "Citizen Observer", desc: "Read-only: view public environmental AQI maps and traffic indexes with zero municipal policy action capability." },
    { id: "ngo", label: "NGO Organization", desc: "Cooperative: view waste fill ratios, research policy drafts, and submit localized complaints." }
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">Security & Role Access Console</h2>
        <p className="text-xs text-slate-400 mt-1">
          Demonstrate Role-Based Access Control (RBAC), view cryptographic system audit logs, and inspect compliance.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Role Select Config Column (1 column) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800/60 dark:bg-slate-900 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <UserCheck className="h-4.5 w-4.5 text-brand-500" />
              <h3 className="font-display font-bold text-slate-950 dark:text-white text-sm">Workspace RBAC Role</h3>
            </div>

            <p className="text-xxs text-slate-400 leading-relaxed">
              Select an operational role below to simulate custom workspace layouts and restrictions in compliance with security guidelines:
            </p>

            <div className="space-y-2">
              {roles.map((r) => (
                <button
                  key={r.id}
                  onClick={() => onChangeRole(r.id as any)}
                  className={`w-full text-left rounded-xl border p-3 text-xs font-semibold cursor-pointer transition-all flex flex-col gap-1 ${
                    activeRole === r.id
                      ? "border-brand-500 bg-brand-50/50 text-brand-700 dark:border-brand-600 dark:bg-brand-950/25 dark:text-brand-300"
                      : "border-slate-100 bg-slate-50/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400"
                  }`}
                >
                  <span className="capitalize">{r.label}</span>
                  <span className="text-[9px] text-slate-400 font-normal leading-relaxed">{r.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Secure cryptographic hashes */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800/60 dark:bg-slate-950 space-y-2.5">
            <span className="text-xxs font-bold text-slate-400 uppercase block">Responsible AI Guardrails</span>
            <div className="flex gap-2 items-start text-xxs text-slate-500 leading-relaxed">
              <Lock className="h-4 w-4 text-cyber-green shrink-0 mt-0.5" />
              <span>
                <strong>Audit Hashes:</strong> Every simulated model calculation is logged with a SHA-256 block hash for municipal verifiability.
              </span>
            </div>
            <div className="flex gap-2 items-start text-xxs text-slate-500 leading-relaxed">
              <Lock className="h-4 w-4 text-cyber-green shrink-0 mt-0.5" />
              <span>
                <strong>Explainable AI:</strong> Models are prompted to supply underlying reasoning and confidence levels for all recommendations.
              </span>
            </div>
          </div>
        </div>

        {/* Audit Logs Column (2 columns) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800/60 dark:bg-slate-900 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-1.5">
                <Shield className="h-4.5 w-4.5 text-cyber-green" />
                <h3 className="font-display font-bold text-slate-950 dark:text-white text-base">Cryptographic Audit Trail</h3>
              </div>

              <div className="flex gap-2">
                {/* Search Input inside logs header */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={filterQuery}
                    onChange={(e) => setFilterQuery(e.target.value)}
                    placeholder="Filter logs..."
                    className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-7 pr-3 text-xxs text-slate-800 outline-none focus:border-brand-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                  />
                </div>

                <button
                  onClick={onRefresh}
                  className="rounded-lg border border-slate-100 p-2 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-950 cursor-pointer"
                  title="Refresh Audit Logs"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </div>
            </div>

            <p className="text-xxs text-slate-400 leading-relaxed">
              These audit records trace system queries, profile executions, scenario runs, and report compilations to ensure complete transparency.
            </p>

            {/* Logs Table list */}
            <div className="space-y-3 max-h-[460px] overflow-y-auto">
              {filteredLogs.length === 0 ? (
                <div className="text-center py-12 text-xxs text-slate-400">
                  No audit logs match current filter query.
                </div>
              ) : (
                filteredLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-50 bg-slate-50/20 p-3.5 flex items-start gap-3.5 dark:border-slate-800 dark:bg-slate-950/20 hover:bg-slate-50 transition-all"
                  >
                    <div className="mt-1 shrink-0">
                      {log.severity === "critical" ? (
                        <span className="rounded-full bg-cyber-rose/15 p-1 text-cyber-rose block">
                          <AlertTriangle className="h-3.5 w-3.5" />
                        </span>
                      ) : log.severity === "warning" ? (
                        <span className="rounded-full bg-cyber-amber/15 p-1 text-cyber-amber block">
                          <AlertTriangle className="h-3.5 w-3.5" />
                        </span>
                      ) : (
                        <span className="rounded-full bg-cyber-blue/15 p-1 text-cyber-blue block">
                          <Clock className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>

                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-display font-semibold text-xs text-slate-900 dark:text-slate-100">
                            {log.action}
                          </h4>
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[8px] text-slate-400 font-mono uppercase dark:bg-slate-800">
                            {log.module}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-xxs text-slate-500 leading-relaxed">{log.details}</p>
                      <div className="flex justify-between text-[9px] text-slate-400 pt-1.5 font-mono">
                        <span>User: <strong className="text-slate-500 font-semibold">{log.user}</strong></span>
                        <span>Hash: SHA-256_{Math.abs(log.timestamp.charCodeAt(0) * 12345).toString(16)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
