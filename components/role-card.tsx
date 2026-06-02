"use client";

import Link from "next/link";
import {
  MapPin,
  Globe,
  ExternalLink,
  Building2,
  ChevronRight,
  FlaskConical,
  Mail,
  BookOpen,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { DiscoveredRole } from "@/lib/types";
import { StatusBadge } from "./status-badge";
import { cn } from "@/lib/utils";

interface RoleCardProps {
  role: DiscoveredRole;
  onResearch?: () => void;
  onEmail?: () => void;
  onPrep?: () => void;
  isWorking?: boolean;
}

export function RoleCard({
  role,
  onResearch,
  onEmail,
  onPrep,
  isWorking,
}: RoleCardProps) {
  const ago = formatDistanceToNow(new Date(role.discovered_at), {
    addSuffix: true,
  });

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 hover:shadow-sm transition-all">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href={`/roles/${role.id}`}
              className="font-semibold text-slate-900 hover:text-blue-600 transition-colors"
            >
              {role.title}
            </Link>
            <StatusBadge status={role.status} />
          </div>
          <p className="text-sm text-slate-600 mt-0.5 flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5" />
            {role.company}
          </p>
        </div>
        <Link
          href={`/roles/${role.id}`}
          className="flex-shrink-0 text-slate-400 hover:text-slate-600"
        >
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
        {role.location && (
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {role.location}
          </span>
        )}
        {role.remote && (
          <span className="flex items-center gap-1 text-green-600">
            <Globe className="w-3 h-3" />
            Remote
          </span>
        )}
        {role.salary && (
          <span className="font-medium text-slate-700">{role.salary}</span>
        )}
        <a
          href={role.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-blue-500 hover:text-blue-700"
          onClick={(e) => e.stopPropagation()}
        >
          <ExternalLink className="w-3 h-3" />
          {role.source}
        </a>
        <span className="text-slate-400">Found {ago}</span>
      </div>

      <p className="mt-2 text-xs text-slate-500 line-clamp-2">
        {role.description}
      </p>

      {(onResearch || onEmail || onPrep) && (
        <div className="mt-3 flex items-center gap-2 pt-3 border-t border-slate-100">
          {onResearch && (
            <button
              onClick={onResearch}
              disabled={isWorking}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors",
                role.research
                  ? "bg-purple-50 text-purple-700 hover:bg-purple-100"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100",
                isWorking && "opacity-50 cursor-not-allowed"
              )}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              {role.research ? "Re-research" : "Research"}
            </button>
          )}
          {onEmail && (
            <button
              onClick={onEmail}
              disabled={isWorking}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors",
                role.outreach_email
                  ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100",
                isWorking && "opacity-50 cursor-not-allowed"
              )}
            >
              <Mail className="w-3.5 h-3.5" />
              {role.outreach_email ? "Re-draft Email" : "Draft Email"}
            </button>
          )}
          {onPrep && (
            <button
              onClick={onPrep}
              disabled={isWorking}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors",
                role.prep_doc
                  ? "bg-green-50 text-green-700 hover:bg-green-100"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100",
                isWorking && "opacity-50 cursor-not-allowed"
              )}
            >
              <BookOpen className="w-3.5 h-3.5" />
              {role.prep_doc ? "Update Prep" : "Prep Doc"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
