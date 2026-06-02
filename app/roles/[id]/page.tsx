"use client";

import { useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, ExternalLink, Globe, MapPin, Building2,
  Loader2, CheckCircle, ChevronDown, ChevronUp, Trash2,
} from "lucide-react";
import { useStore } from "@/lib/context";
import { getApiKey, STATUS_LABELS, STATUS_ORDER, cn } from "@/lib/utils";
import type { AgentLog, RoleStatus } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";
import { AgentLogView } from "@/components/agent-log";
import { formatDistanceToNow } from "date-fns";

export default function RoleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { getRole, updateRole, deleteRole } = useStore();
  const role = getRole(id);

  const [working, setWorking] = useState<"research" | "email" | "prep" | null>(null);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [editingEmail, setEditingEmail] = useState(false);
  const [emailBody, setEmailBody] = useState("");
  const [showResearch, setShowResearch] = useState(true);
  const [showEmail, setShowEmail] = useState(true);
  const [showPrep, setShowPrep] = useState(true);

  if (!role) return (
    <div className="text-center py-16">
      <p className="text-slate-500">Role not found.</p>
      <Link href="/roles" className="text-blue-600 hover:underline text-sm mt-2 block">Back to roles</Link>
    </div>
  );

  const addLog = (message: string, type: AgentLog["type"] = "info") =>
    setLogs((prev) => [...prev, { timestamp: new Date().toISOString(), message, type }]);

  const runAgent = async (agentType: "research" | "email" | "prep") => {
    const apiKey = getApiKey();
    if (!apiKey) { addLog("API key not set — go to Settings", "error"); return; }
    setWorking(agentType); setLogs([]);
    addLog(`Running ${agentType} agent for ${role.company}...`);
    const endpoint = agentType === "research" ? "/api/research" : agentType === "email" ? "/api/email" : "/api/prep";
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role, apiKey }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      if (agentType === "research") {
        updateRole({ ...role, research: data.research, status: "researched" });
        addLog("Research complete", "success");
      } else if (agentType === "email") {
        const newStatus: RoleStatus = role.status === "new" || role.status === "researched" ? "emailed" : role.status;
        updateRole({ ...role, outreach_email: data.email, status: newStatus });
        setEmailBody(data.email.body);
        addLog("Email drafted", "success");
      } else {
        updateRole({ ...role, prep_doc: data.prep });
        addLog("Prep doc ready", "success");
      }
    } catch (err) {
      addLog(err instanceof Error ? err.message : "Agent failed", "error");
    } finally { setWorking(null); }
  };

  const markEmailSent = () => {
    if (!role.outreach_email) return;
    updateRole({ ...role, outreach_email: { ...role.outreach_email, sent: true, sent_at: new Date().toISOString() }, status: "applied" });
  };

  const saveEmailEdits = () => {
    if (!role.outreach_email) return;
    updateRole({ ...role, outreach_email: { ...role.outreach_email, body: emailBody } });
    setEditingEmail(false);
  };

  const handleDelete = () => {
    if (confirm(`Delete this role? (${role.title} at ${role.company})`)) {
      deleteRole(role.id); router.push("/roles");
    }
  };

  const Section = ({ title, done, onRun, label, show, onToggle, children }: {
    title: string; done: boolean; onRun: () => void; label: string;
    show: boolean; onToggle: () => void; children: React.ReactNode;
  }) => (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <p className="font-medium text-slate-900">{title}</p>
          {done && <CheckCircle className="w-4 h-4 text-green-500" />}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onRun} disabled={working !== null}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-700 text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50">
            {working ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
            {label}
          </button>
          {done && (
            <button onClick={onToggle} className="text-slate-400 hover:text-slate-600">
              {show ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>
      {done && show && children}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/roles" className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-3">
            <ArrowLeft className="w-4 h-4" />Back to roles
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">{role.title}</h1>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="flex items-center gap-1 text-slate-600"><Building2 className="w-4 h-4" />{role.company}</span>
            {role.location && <span className="flex items-center gap-1 text-slate-500 text-sm"><MapPin className="w-3.5 h-3.5" />{role.location}</span>}
            {role.remote && <span className="flex items-center gap-1 text-green-600 text-sm"><Globe className="w-3.5 h-3.5" />Remote</span>}
            <StatusBadge status={role.status} />
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <a href={role.url} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 hover:border-slate-300">
            <ExternalLink className="w-3.5 h-3.5" />View posting
          </a>
          <button onClick={handleDelete} className="p-1.5 text-slate-400 hover:text-red-500">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <p className="text-sm font-medium text-slate-700 mb-2">Status</p>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_ORDER.map((s) => (
            <button key={s} onClick={() => updateRole({ ...role, status: s })}
              className={cn("px-2.5 py-1 rounded-full text-xs font-medium transition-colors",
                role.status === s ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200")}>
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <p className="text-sm font-medium text-slate-700 mb-2">Role Summary</p>
        <p className="text-sm text-slate-600">{role.description}</p>
        {role.salary && <p className="text-sm font-medium text-slate-900 mt-2">{role.salary}</p>}
        <p className="text-xs text-slate-400 mt-2">Found via {role.source} · {formatDistanceToNow(new Date(role.discovered_at), { addSuffix: true })}</p>
      </div>

      {logs.length > 0 && <AgentLogView logs={logs} running={working !== null} />}

      <Section title="Company Research" done={!!role.research}
        onRun={() => runAgent("research")} label={role.research ? "Re-research" : "Research Company"}
        show={showResearch} onToggle={() => setShowResearch(v => !v)}>
        <div className="p-4 space-y-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Overview</p>
            <p className="text-sm text-slate-700">{role.research?.company_overview}</p>
          </div>
          {(role.research?.recent_news.length ?? 0) > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Recent News</p>
              <ul className="space-y-1">
                {role.research?.recent_news.map((n, i) => (
                  <li key={i} className="text-sm text-slate-700 flex gap-2"><span className="text-blue-500 font-bold">·</span>{n}</li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Culture</p>
            <p className="text-sm text-slate-700">{role.research?.culture_notes}</p>
          </div>
          {role.research?.team_info && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Team</p>
              <p className="text-sm text-slate-700">{role.research.team_info}</p>
            </div>
          )}
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Why Apply</p>
            <p className="text-sm text-slate-700">{role.research?.why_good_fit}</p>
          </div>
          {role.research?.hiring_manager && (
            <div className="bg-blue-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-blue-700 mb-0.5">Potential Contact</p>
              <p className="text-sm text-blue-900">{role.research.hiring_manager}</p>
            </div>
          )}
        </div>
      </Section>

      <Section title="Outreach Email" done={!!role.outreach_email}
        onRun={() => runAgent("email")} label={role.outreach_email ? "Re-draft" : "Draft Email"}
        show={showEmail} onToggle={() => setShowEmail(v => !v)}>
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-500 w-14">To:</span>
            <span className="text-slate-900">{role.outreach_email?.to}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-500 w-14">Subject:</span>
            <span className="font-medium text-slate-900">{role.outreach_email?.subject}</span>
          </div>
          <div className="border-t border-slate-100 pt-3">
            {editingEmail ? (
              <div className="space-y-2">
                <textarea value={emailBody} onChange={(e) => setEmailBody(e.target.value)} rows={12}
                  className="w-full text-sm text-slate-700 border border-slate-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono" />
                <div className="flex gap-2">
                  <button onClick={saveEmailEdits} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">Save</button>
                  <button onClick={() => setEditingEmail(false)} className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600">Cancel</button>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{role.outreach_email?.body}</p>
                <div className="flex items-center gap-2 mt-3">
                  {!role.outreach_email?.sent ? (
                    <>
                      <button onClick={() => { setEmailBody(role.outreach_email!.body); setEditingEmail(true); }}
                        className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 hover:border-slate-300">Edit</button>
                      <button onClick={markEmailSent}
                        className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5" />Mark as Sent
                      </button>
                    </>
                  ) : (
                    <p className="text-xs text-green-600 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Sent {role.outreach_email?.sent_at ? formatDistanceToNow(new Date(role.outreach_email.sent_at), { addSuffix: true }) : ""}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </Section>

      <Section title="Interview Prep" done={!!role.prep_doc}
        onRun={() => runAgent("prep")} label={role.prep_doc ? "Regenerate" : "Generate Prep Doc"}
        show={showPrep} onToggle={() => setShowPrep(v => !v)}>
        <div className="p-4 space-y-4">
          <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Role Summary</p><p className="text-sm text-slate-700">{role.prep_doc?.role_summary}</p></div>
          <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Company Context</p><p className="text-sm text-slate-700">{role.prep_doc?.company_context}</p></div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Likely Questions</p>
            <ol className="space-y-1.5">
              {role.prep_doc?.likely_questions.map((q, i) => (
                <li key={i} className="text-sm text-slate-700 flex gap-2"><span className="text-blue-500 font-bold flex-shrink-0">{i + 1}.</span>{q}</li>
              ))}
            </ol>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Your Talking Points</p>
            <ul className="space-y-1.5">
              {role.prep_doc?.talking_points.map((p, i) => (
                <li key={i} className="text-sm text-slate-700 flex gap-2"><span className="text-green-500 font-bold">✓</span>{p}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Research Before Interview</p>
            <ul className="space-y-1.5">
              {role.prep_doc?.things_to_research.map((t, i) => (
                <li key={i} className="text-sm text-slate-700 flex gap-2"><span className="text-amber-500 font-bold">→</span>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </div>
  );
}
