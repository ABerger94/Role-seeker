export type RoleStatus =
  | "new"
  | "researched"
  | "emailed"
  | "applied"
  | "interviewing"
  | "offer"
  | "rejected"
  | "archived";

export interface DiscoveredRole {
  id: string;
  title: string;
  company: string;
  location: string;
  remote: boolean;
  url: string;
  description: string;
  salary?: string;
  posted_date?: string;
  source: string;
  discovered_at: string;
  status: RoleStatus;
  research?: CompanyResearch;
  outreach_email?: OutreachEmail;
  prep_doc?: PrepDoc;
}

export interface CompanyResearch {
  company_overview: string;
  recent_news: string[];
  culture_notes: string;
  hiring_manager?: string;
  team_info: string;
  why_good_fit: string;
  generated_at: string;
}

export interface OutreachEmail {
  to?: string;
  subject: string;
  body: string;
  generated_at: string;
  sent: boolean;
  sent_at?: string;
}

export interface PrepDoc {
  role_summary: string;
  company_context: string;
  likely_questions: string[];
  talking_points: string[];
  things_to_research: string[];
  generated_at: string;
}

export interface SearchCriteria {
  target_roles: string[];
  skills: string[];
  location: string;
  remote_ok: boolean;
  salary_min?: number;
  experience_years?: number;
  exclude_companies: string[];
}

export interface UserProfile {
  name: string;
  email: string;
  resume_summary: string;
  linkedin?: string;
  current_role?: string;
  criteria: SearchCriteria;
}

export interface AgentLog {
  timestamp: string;
  message: string;
  type: "info" | "success" | "error";
}
