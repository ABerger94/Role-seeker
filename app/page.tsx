"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  Search,
  Mail,
  BookOpen,
  Zap,
  ArrowRight,
  AlertCircle,
  Loader2,
  TrendingUp,
} from "lucide-react";
import { useStore } from "@/lib/context";
import { getApiKey } from "@/lib/utils";
import type { AgentLog, DiscoveredRole } from "@/lib/types";
import { AgentLogView } from "@/components/agent-log";
import { RoleCard } from "@/components/role-card";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { roles, profile, addRoles, loaded } = useStore();
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [error, setError] = useState("");
  const [newRoles, setNewRoles] = useState<DiscoveredRole[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const activeRoles = roles.filter(
    (r) => !["rejected", "archived"].includes(r.status)
  );
  const emailsReady = roles.filter(
    (r) => r.outreach_email && !r.outreach_email.sent
  );
  const prepDocs = roles.filter((r) => r.prep_doc);
  const interviewing = roles.filter((r) => r.status === "interviewing");

  const lastFound = roles[0]
    ? formatDistanceToNow(new Date(roles[0].discovered_at), { addSuffix: true })
    : null;

  const addLog = (message: string, type: AgentLog["type"] = "info") => {
    setLogs((prev) => [
      ...prev,
      { timestamp: new Date().toISOString(), message, type },
    ]);
  };

  const runSearch = async () => {
    const apiKey = getApiKey();
    if (!apiKey) {
      setError("Add your Anthropic API key in Settings to run the search agent.");
      return;
    }
    if (!profile.criteria.target_roles.length) {
      setError("Set your target roles in Settings before running a search.");
      return;
    }

    setRunning(true);
    setError("");
    setLogs([]);
    setNewRoles([]);
    abortRef.current = new AbortController();

    try {
      const res = await fetch("/api/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ criteria: profile.criteria, apiKey }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) throw new Error("Discovery failed");

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response stream");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = JSON.parse(line.slice(6));

          if (data.type === "log") {
            addLog(data.message, "info");
          } else if (data.type === "complete") {
            addLog(data.message, "success");
            const found: DiscoveredRole[] = data.roles;
            setNewRoles(found);
            addRoles(found);
          } else if (data.type === "error") {
            addLog(data.message, "error");
            setError(data.message);
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        const msg = err instanceof Error ? err.message : "Search failed";
        setError(msg);
        addLog(msg, "error");
      }
    } finally {
      setRunning(false);
    }
  };

  if (!loaded) return null;

  const hasSetup = profile.name && profile.criteria.target_roles.length > 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {profile.name ? `Good morning, ${profile.name.split(" ")[0]}` : "Welcome to Role Seeker"}
        </h1>
        <p className="text-slate-500 mt-1">
          {lastFound
            ? `Last search ${lastFound} · ${activeRoles.length} active roles in pipeline`
            : "Your AI job-search agent, ready to find roles and draft outreach."}
        </p>
      </div>

      {!hasSetup && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 flex items-start gap-4">
          <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-blue-900">Set up your profile first</p>
            <p className="text-sm text-blue-700 mt-1">
              Add your background, target roles, and Anthropic API key so the agent knows what to search for.
            </p>
            <Link
              href="/settings"
              className="inline-flex items-center gap-1 mt-3 text-sm font-medium text-blue-700 hover:text-blue-900"
            >
              Go to Settings <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Active Roles", value: activeRoles.length, icon: Search, color: "text-blue-600", bg: "bg-blue-50", href: "/roles" },
          { label: "Emails Ready", value: emailsReady.length, icon: Mail, color: "text-amber-600", bg: "bg-amber-50", href: "/outreach" },
          { label: "Prep Docs", value: prepDocs.length, icon: BookOpen, color: "text-green-600", bg: "bg-green-50", href: "/prep" },
          { label: "Interviewing", value: interviewing.length, icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50", href: "/roles?status=interviewing" },
        ].map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <div className="bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 hover:shadow-sm transition-all cursor-pointer">
              <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center mb-3`}>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Run Morning Search</h2>
            <p className="text-slate-400 text-sm mt-1 max-w-md">
              Launch the discovery agent to find matching roles, research companies, and draft outreach.
            </p>
            {profile.criteria.target_roles.length > 0 && (
              <p className="text-slate-300 text-xs mt-2">
                Searching for:{" "}
                <span className="text-blue-400">{profile.criteria.target_roles.join(", ")}</span>
                {profile.criteria.location && (
                  <> in <span className="text-blue-400">{profile.criteria.location}</span>
                  {profile.criteria.remote_ok && <span className="text-blue-400"> or remote</span>}</>
                )}
              </p>
            )}
          </div>
          <button
            onClick={runSearch}
            disabled={running || !hasSetup}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-medium text-sm transition-colors flex-shrink-0"
          >
            {running ? (
              <><Loader2 className="w-4 h-4 animate-spin" />Searching...</>
            ) : (
              <><Zap className="w-4 h-4" />Run Search</>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 bg-red-900/30 border border-red-700 rounded-lg p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {(logs.length > 0 || running) && (
          <div className="mt-4"><AgentLogView logs={logs} running={running} /></div>
        )}
      </div>

      {newRoles.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-slate-900">Just discovered — {newRoles.length} new roles</h2>
            <Link href="/roles" className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid gap-3">
            {newRoles.slice(0, 5).map((role) => (
              <RoleCard key={role.id} role={role} />
            ))}
          </div>
        </div>
      )}

      {emailsReady.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-slate-900">
              {emailsReady.length} email{emailsReady.length !== 1 ? "s" : ""} ready for review
            </h2>
            <Link href="/outreach" className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
              Review <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {emailsReady.slice(0, 3).map((role) => (
              <Link key={role.id} href={`/roles/${role.id}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-slate-900">{role.outreach_email?.subject}</p>
                  <p className="text-xs text-slate-500">{role.title} at {role.company}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
