import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { RoleStatus } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const STATUS_LABELS: Record<RoleStatus, string> = {
  new: "New",
  researched: "Researched",
  emailed: "Emailed",
  applied: "Applied",
  interviewing: "Interviewing",
  offer: "Offer",
  rejected: "Rejected",
  archived: "Archived",
};

export const STATUS_COLORS: Record<RoleStatus, string> = {
  new: "bg-blue-100 text-blue-700",
  researched: "bg-purple-100 text-purple-700",
  emailed: "bg-amber-100 text-amber-700",
  applied: "bg-sky-100 text-sky-700",
  interviewing: "bg-orange-100 text-orange-700",
  offer: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-600",
  archived: "bg-gray-100 text-gray-500",
};

export const STATUS_ORDER: RoleStatus[] = [
  "new",
  "researched",
  "emailed",
  "applied",
  "interviewing",
  "offer",
  "rejected",
  "archived",
];

export function getApiKey(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("role_seeker_api_key") ?? "";
}

export function setApiKey(key: string): void {
  localStorage.setItem("role_seeker_api_key", key);
}
