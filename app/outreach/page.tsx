"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, CheckCircle, ExternalLink, ArrowRight } from "lucide-react";
import { useStore } from "@/lib/context";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

type Tab = "pending" | "sent";

export default function OutreachPage() {
  const { roles, updateRole, loaded } = useStore();
  const [tab, setTab] = useState<Tab>("pending");

  const withEmails = roles.filter((r) => r.outreach_email);
  const pending = withEmails.filter((r) => !r.outreach_email!.sent);
  const sent = withEmails.filter((r) => r.outreach_email!.sent);
  const list = tab === "pending" ? pending : sent;

  const markSent = (roleId: string) => {
    const role = roles.find((r) => r.id === roleId);
    if (!role?.outreach_email) return;
    updateRole({ ...role, outreach_email: { ...role.outreach_email, sent: true, sent_at: new Date().toISOString() }, status: "applied" });
  };

  if (!loaded) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Outreach</h1>
        <p className="text-slate-500 mt-1">{pending.length} pending · {sent.length} sent</p>
      </div>

      <div className="flex gap-1 bg-slate-100 rounded-lg p-1 w-fit">
        {(["pending", "sent"] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={cn("px-4 py-1.5 rounded-md text-sm font-medium transition-colors",
              tab === t ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900")}>
            {t === "pending" ? "Pending Review" : "Sent"}
            <span className="ml-1.5 text-xs font-normal text-slate-500">({t === "pending" ? pending.length : sent.length})</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Mail className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">{tab === "pending" ? "No emails pending review" : "No emails sent yet"}</p>
          <p className="text-sm mt-1">{tab === "pending" ? "Run the email agent on a role to draft outreach" : "Mark emails as sent after you send them"}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {list.map((role) => (
            <div key={role.id} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 truncate">{role.outreach_email!.subject}</p>
                  <p className="text-sm text-slate-500 mt-0.5">To: {role.outreach_email!.to} · <span className="font-medium text-slate-700">{role.title} at {role.company}</span></p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {role.outreach_email!.sent ? (
                    <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Sent {role.outreach_email!.sent_at ? formatDistanceToNow(new Date(role.outreach_email!.sent_at), { addSuffix: true }) : ""}
                    </span>
                  ) : (
                    <button onClick={() => markSent(role.id)} className="flex items-center gap-1.5 px-2.5 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-medium">
                      <CheckCircle className="w-3.5 h-3.5" />Mark Sent
                    </button>
                  )}
                  <Link href={`/roles/${role.id}`} className="p-1.5 text-slate-400 hover:text-slate-600">
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              <div className="mt-3 bg-slate-50 rounded-lg p-3 text-sm text-slate-700 whitespace-pre-wrap max-h-48 overflow-y-auto">
                {role.outreach_email!.body}
              </div>
              <div className="mt-2 flex items-center gap-3">
                <a href={role.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700">
                  <ExternalLink className="w-3 h-3" />Job posting
                </a>
                <Link href={`/roles/${role.id}`} className="text-xs text-slate-500 hover:text-slate-700">Edit email →</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
