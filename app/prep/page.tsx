"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronDown, ChevronUp, ArrowRight } from "lucide-react";
import { useStore } from "@/lib/context";
import { StatusBadge } from "@/components/status-badge";
import { formatDistanceToNow } from "date-fns";

export default function PrepPage() {
  const { roles, loaded } = useStore();
  const [expanded, setExpanded] = useState<string | null>(null);
  const withPrep = roles.filter((r) => r.prep_doc);

  if (!loaded) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Interview Prep</h1>
        <p className="text-slate-500 mt-1">{withPrep.length} prep doc{withPrep.length !== 1 ? "s" : ""} ready</p>
      </div>

      {withPrep.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No prep docs yet</p>
          <p className="text-sm mt-1">Open a role and click <span className="font-medium text-slate-600">Generate Prep Doc</span> to get started</p>
          <Link href="/roles" className="inline-flex items-center gap-1 mt-4 text-sm text-blue-600 hover:text-blue-800">
            Browse roles <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {withPrep.map((role) => {
            const isOpen = expanded === role.id;
            const prep = role.prep_doc!;
            return (
              <div key={role.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <button className="w-full flex items-center justify-between px-4 py-4 hover:bg-slate-50 transition-colors"
                  onClick={() => setExpanded(isOpen ? null : role.id)}>
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{role.title}</span>
                      <StatusBadge status={role.status} />
                    </div>
                    <p className="text-sm text-slate-500 mt-0.5">{role.company} · {formatDistanceToNow(new Date(prep.generated_at), { addSuffix: true })}</p>
                  </div>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 p-4 space-y-5">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Role Summary</p>
                      <p className="text-sm text-slate-700">{prep.role_summary}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Company Context</p>
                      <p className="text-sm text-slate-700">{prep.company_context}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Likely Questions ({prep.likely_questions.length})</p>
                      <ol className="space-y-2">
                        {prep.likely_questions.map((q, i) => (
                          <li key={i} className="flex gap-2.5 text-sm text-slate-700">
                            <span className="text-blue-500 font-bold flex-shrink-0 w-5">{i + 1}.</span>{q}
                          </li>
                        ))}
                      </ol>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Your Talking Points</p>
                      <ul className="space-y-2">
                        {prep.talking_points.map((p, i) => (
                          <li key={i} className="flex gap-2.5 text-sm text-slate-700"><span className="text-green-500 font-bold flex-shrink-0">✓</span>{p}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Research Before Interview</p>
                      <ul className="space-y-2">
                        {prep.things_to_research.map((t, i) => (
                          <li key={i} className="flex gap-2.5 text-sm text-slate-700"><span className="text-amber-500 font-bold flex-shrink-0">→</span>{t}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="pt-2 border-t border-slate-100">
                      <Link href={`/roles/${role.id}`} className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
                        Open full role <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
