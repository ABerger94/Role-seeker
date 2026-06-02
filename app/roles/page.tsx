"use client";

import { useState } from "react";
import { useStore } from "@/lib/context";
import { getApiKey } from "@/lib/utils";
import type { AgentLog, DiscoveredRole, RoleStatus } from "@/lib/types";
import { RoleCard } from "@/components/role-card";
import { AgentLogView } from "@/components/agent-log";
import { Search, Filter } from "lucide-react";
import { cn, STATUS_LABELS, STATUS_ORDER } from "@/lib/utils";

const FILTER_STATUSES: (RoleStatus | "all")[] = [
  "all", "new", "researched", "emailed", "interviewing", "offer", "rejected", "archived",
];

export default function RolesPage() {
  const { roles, updateRole, loaded } = useStore();
  const [statusFilter, setStatusFilter] = useState<RoleStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [logs, setLogs] = useState<AgentLog[]>([]);

  const addLog = (message: string, type: AgentLog["type"] = "info") => {
    setLogs((prev) => [...prev, { timestamp: new Date().toISOString(), message, type }]);
  };

  const runResearch = async (role: DiscoveredRole) => {
    const apiKey = getApiKey();
    if (!apiKey) { addLog("API key not set — go to Settings", "error"); return; }
    setWorkingId(role.id); setLogs([]);
    addLog(`Researching ${role.company}...`);
    try {
      const res = await fetch("/api/research", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role, apiKey }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      updateRole({ ...role, research: data.research, status: "researched" });
      addLog(`Research complete for ${role.company}`, "success");
    } catch (err) {
      addLog(err instanceof Error ? err.message : "Research failed", "error");
    } finally { setWorkingId(null); }
  };

  const runEmail = async (role: DiscoveredRole) => {
    const apiKey = getApiKey();
    if (!apiKey) { addLog("API key not set — go to Settings", "error"); return; }
    setWorkingId(role.id); setLogs([]);
    addLog(`Drafting outreach email for ${role.company}...`);
    try {
      const res = await fetch("/api/email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role, apiKey }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      const newStatus: RoleStatus = role.status === "new" || role.status === "researched" ? "emailed" : role.status;
      updateRole({ ...role, outreach_email: data.email, status: newStatus });
      addLog(`Email drafted for ${role.company}`, "success");
    } catch (err) {
      addLog(err instanceof Error ? err.message : "Email drafting failed", "error");
    } finally { setWorkingId(null); }
  };

  const runPrep = async (role: DiscoveredRole) => {
    const apiKey = getApiKey();
    if (!apiKey) { addLog("API key not set — go to Settings", "error"); return; }
    setWorkingId(role.id); setLogs([]);
    addLog(`Generating interview prep for ${role.company}...`);
    try {
      const res = await fetch("/api/prep", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role, apiKey }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      updateRole({ ...role, prep_doc: data.prep });
      addLog(`Prep doc ready for ${role.title} at ${role.company}`, "success");
    } catch (err) {
      addLog(err instanceof Error ? err.message : "Prep doc failed", "error");
    } finally { setWorkingId(null); }
  };

  const filtered = roles.filter((r) => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    if (search && !r.title.toLowerCase().includes(search.toLowerCase()) && !r.company.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  if (!loaded) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Discovered Roles</h1>
        <p className="text-slate-500 mt-1">{roles.length} roles found · Research, draft emails, and prepare for interviews</p>
      </div>

      {logs.length > 0 && <AgentLogView logs={logs} running={workingId !== null} />}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" placeholder="Search roles or companies..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
        </div>
        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1 overflow-x-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400 ml-1.5 flex-shrink-0" />
          {FILTER_STATUSES.slice(0, 6).map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={cn("px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors",
                statusFilter === s ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50")}>
              {s === "all" ? "All" : STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No roles found</p>
          <p className="text-sm mt-1">{roles.length === 0 ? "Run a search from the Dashboard to discover roles" : "Try adjusting your filters"}</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((role) => (
            <RoleCard key={role.id} role={role}
              onResearch={() => runResearch(role)}
              onEmail={() => runEmail(role)}
              onPrep={() => runPrep(role)}
              isWorking={workingId === role.id} />
          ))}
        </div>
      )}
    </div>
  );
}
