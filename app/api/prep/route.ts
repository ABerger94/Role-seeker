import Anthropic from "@anthropic-ai/sdk";
import type { DiscoveredRole, UserProfile, PrepDoc } from "@/lib/types";

export const maxDuration = 60;

export async function POST(request: Request) {
  const { role, profile, apiKey }: { role: DiscoveredRole; profile: UserProfile; apiKey: string } = await request.json();

  if (!apiKey) return Response.json({ error: "API key required" }, { status: 401 });

  const client = new Anthropic({ apiKey });

  const researchContext = role.research
    ? `\nCompany Context:\n${role.research.company_overview}\nNews: ${role.research.recent_news.join("; ")}\nCulture: ${role.research.culture_notes}\nTeam: ${role.research.team_info}`
    : "";

  const response = await client.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 4096,
    messages: [{
      role: "user",
      content: `Create an interview prep document for this candidate and role.\n\nCandidate:\n- Name: ${profile.name}\n- Background: ${profile.resume_summary}\n- Current Role: ${profile.current_role || "Not specified"}\n\nRole:\n- Title: ${role.title} at ${role.company}\n- Description: ${role.description}\n${researchContext}\n\nCreate a prep doc with:\n1. Role summary (core responsibilities, what success looks like in 90 days)\n2. Company context (key things to know walking into the interview)\n3. 8-10 likely interview questions based on the role\n4. 5-6 strong talking points about the candidate\n5. 3-5 things to research before the interview\n\nReturn JSON:\n{\n  "role_summary": "paragraph about role",\n  "company_context": "key things to know",\n  "likely_questions": ["q1", "q2", ...],\n  "talking_points": ["p1", "p2", ...],\n  "things_to_research": ["t1", "t2", ...]\n}\n\nReturn ONLY valid JSON, no other text.`,
    }],
  });

  const textContent = response.content.find((c) => c.type === "text");
  if (!textContent || textContent.type !== "text") return Response.json({ error: "No prep doc generated" }, { status: 500 });

  const jsonMatch = textContent.text.trim().match(/\{[\s\S]*\}/);
  if (!jsonMatch) return Response.json({ error: "Could not parse prep doc" }, { status: 500 });

  const prep: PrepDoc = { ...JSON.parse(jsonMatch[0]), generated_at: new Date().toISOString() };
  return Response.json({ prep });
}
