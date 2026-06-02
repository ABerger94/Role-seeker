import Anthropic from "@anthropic-ai/sdk";
import type { DiscoveredRole, CompanyResearch } from "@/lib/types";

export const maxDuration = 90;

export async function POST(request: Request) {
  const { role, apiKey }: { role: DiscoveredRole; apiKey: string } = await request.json();

  if (!apiKey) return Response.json({ error: "API key required" }, { status: 401 });

  const client = new Anthropic({ apiKey });

  const response = await client.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 4096,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tools: [{ type: "web_search_20250305", name: "web_search" } as any],
    messages: [{
      role: "user",
      content: `Research the company "${role.company}" for a job seeker applying for "${role.title}".\n\nProvide:\n1. Company overview (size, stage, what they do)\n2. Recent news (last 3-6 months)\n3. Engineering/team culture\n4. Hiring manager context\n5. Why this is a good fit based on: "${role.description}"\n\nReturn JSON:\n{\n  "company_overview": "2-3 paragraphs",\n  "recent_news": ["item1", "item2", "item3"],\n  "culture_notes": "1-2 paragraphs",\n  "hiring_manager": "Name/title or null",\n  "team_info": "team structure and tech stack",\n  "why_good_fit": "why this role is compelling"\n}\n\nReturn ONLY valid JSON, no other text.`,
    }],
  });

  const textContent = response.content.find((c) => c.type === "text");
  if (!textContent || textContent.type !== "text") return Response.json({ error: "No research returned" }, { status: 500 });

  const jsonMatch = textContent.text.trim().match(/\{[\s\S]*\}/);
  if (!jsonMatch) return Response.json({ error: "Could not parse research" }, { status: 500 });

  const research: CompanyResearch = { ...JSON.parse(jsonMatch[0]), generated_at: new Date().toISOString() };
  return Response.json({ research });
}
