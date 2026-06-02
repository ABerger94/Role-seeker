import Anthropic from "@anthropic-ai/sdk";
import { v4 as uuidv4 } from "uuid";
import type { SearchCriteria, DiscoveredRole } from "@/lib/types";

export const maxDuration = 120;

export async function POST(request: Request) {
  const { criteria, apiKey }: { criteria: SearchCriteria; apiKey: string } =
    await request.json();

  if (!apiKey) {
    return Response.json({ error: "API key required" }, { status: 401 });
  }

  const client = new Anthropic({ apiKey });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: object) => {
        controller.enqueue(encoder.encode("data: " + JSON.stringify(data) + "\n\n"));
      };

      try {
        send({ type: "log", message: "Starting role discovery agent..." });

        const rolesQuery = criteria.target_roles.join(", ");
        const skillsStr = criteria.skills.join(", ");
        const locationStr = criteria.remote_ok ? `${criteria.location} or remote` : criteria.location;
        const excludeStr = criteria.exclude_companies.length
          ? `Exclude these companies: ${criteria.exclude_companies.join(", ")}.` : "";

        const prompt = `You are an expert job search agent. Search the web for current job postings that match these criteria:\n\nTarget Roles: ${rolesQuery}\nSkills Required: ${skillsStr}\nLocation: ${locationStr}\n${criteria.salary_min ? `Minimum Salary: $${criteria.salary_min.toLocaleString()}` : ""}\n${excludeStr}\n\nSearch LinkedIn Jobs, Indeed, Glassdoor, Lever, Greenhouse, and company career pages. Find 10-20 relevant, recently posted positions.\n\nReturn a JSON array of roles with these exact fields: title, company, location, remote (bool), url, description (2-3 sentences), salary (or null), posted_date (or null), source.\n\nReturn ONLY valid JSON array, no other text.`;

        send({ type: "log", message: `Searching for ${rolesQuery} roles in ${locationStr}...` });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const webSearchTool: any = { type: "web_search_20250305", name: "web_search" };
        const response = await client.messages.create({
          model: "claude-opus-4-8",
          max_tokens: 8192,
          tools: [webSearchTool],
          messages: [{ role: "user", content: prompt }],
        });

        send({ type: "log", message: "Processing search results..." });

        const textContent = response.content.find((c) => c.type === "text");
        if (!textContent || textContent.type !== "text") {
          send({ type: "error", message: "No results returned from search" });
          controller.close(); return;
        }

        const text = textContent.text.trim();
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (!jsonMatch) {
          send({ type: "error", message: "Could not parse role data from response" });
          controller.close(); return;
        }

        const rawRoles = JSON.parse(jsonMatch[0]) as Array<{
          title: string; company: string; location: string; remote: boolean;
          url: string; description: string; salary?: string | null;
          posted_date?: string | null; source: string;
        }>;

        const roles: DiscoveredRole[] = rawRoles.map((r) => ({
          id: uuidv4(),
          title: r.title, company: r.company, location: r.location,
          remote: r.remote ?? false, url: r.url, description: r.description,
          salary: r.salary ?? undefined, posted_date: r.posted_date ?? undefined,
          source: r.source, discovered_at: new Date().toISOString(), status: "new",
        }));

        send({ type: "complete", message: `Found ${roles.length} matching roles`, roles });
      } catch (err) {
        send({ type: "error", message: err instanceof Error ? err.message : "Unknown error" });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
  });
}
