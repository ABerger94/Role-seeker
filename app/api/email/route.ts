import Anthropic from "@anthropic-ai/sdk";
import type { DiscoveredRole, UserProfile, OutreachEmail } from "@/lib/types";

export const maxDuration = 60;

export async function POST(request: Request) {
  const { role, profile, apiKey }: { role: DiscoveredRole; profile: UserProfile; apiKey: string } = await request.json();

  if (!apiKey) return Response.json({ error: "API key required" }, { status: 401 });

  const client = new Anthropic({ apiKey });

  const researchContext = role.research
    ? `\nCompany Research:\n- Overview: ${role.research.company_overview}\n- News: ${role.research.recent_news.join("; ")}\n- Culture: ${role.research.culture_notes}\n${role.research.hiring_manager ? `- Contact: ${role.research.hiring_manager}` : ""}\n- Why fit: ${role.research.why_good_fit}`
    : "";

  const response = await client.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 2048,
    messages: [{
      role: "user",
      content: `Write a cold outreach email from a job seeker to a hiring manager at ${role.company}.\n\nSender:\n- Name: ${profile.name}\n- Email: ${profile.email}\n- Current Role: ${profile.current_role || "Not specified"}\n- Background: ${profile.resume_summary}\n${profile.linkedin ? `- LinkedIn: ${profile.linkedin}` : ""}\n\nTarget Role:\n- Title: ${role.title} at ${role.company}\n- Description: ${role.description}\n${researchContext}\n\nWrite an email that:\n1. Opens with a specific genuine hook (recent company news/product)\n2. Explains fit in 2-3 specific points\n3. Asks for 20-minute conversation\n4. Is under 200 words\n5. Has a clear subject line\n\nReturn JSON: { "to": "recipient", "subject": "subject line", "body": "email body with \\n for newlines" }\nReturn ONLY valid JSON, no other text.`,
    }],
  });

  const textContent = response.content.find((c) => c.type === "text");
  if (!textContent || textContent.type !== "text") return Response.json({ error: "No email generated" }, { status: 500 });

  const jsonMatch = textContent.text.trim().match(/\{[\s\S]*\}/);
  if (!jsonMatch) return Response.json({ error: "Could not parse email" }, { status: 500 });

  const email: OutreachEmail = { ...JSON.parse(jsonMatch[0]), generated_at: new Date().toISOString(), sent: false };
  return Response.json({ email });
}
