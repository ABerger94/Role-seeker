"use client";

import { CheckCircle, AlertCircle, Loader2, Info } from "lucide-react";
import type { AgentLog } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AgentLogProps {
  logs: AgentLog[];
  running: boolean;
}

export function AgentLogView({ logs, running }: AgentLogProps) {
  if (logs.length === 0 && !running) return null;

  return (
    <div className="bg-slate-950 rounded-xl p-4 font-mono text-sm space-y-1.5 max-h-64 overflow-y-auto">
      {logs.map((log, i) => (
        <div key={i} className="flex items-start gap-2">
          {log.type === "success" ? (
            <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
          ) : log.type === "error" ? (
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
          )}
          <span
            className={cn(
              log.type === "success" && "text-green-400",
              log.type === "error" && "text-red-400",
              log.type === "info" && "text-slate-300"
            )}
          >
            <span className="text-slate-500 text-xs mr-2">
              {new Date(log.timestamp).toLocaleTimeString()}
            </span>
            {log.message}
          </span>
        </div>
      ))}
      {running && (
        <div className="flex items-center gap-2 text-blue-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Agent running...</span>
        </div>
      )}
    </div>
  );
}
