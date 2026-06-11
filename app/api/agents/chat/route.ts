import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export const runtime = "nodejs";

const DEFAULT_VAULT = "C:\\Users\\ianga\\OneDrive\\Documents\\founderos\\Ian";
const VAULT = process.env.OBSIDIAN_VAULT_PATH ?? DEFAULT_VAULT;
const AGENTS_DIR = path.join(VAULT, "Agents");

async function loadOrchestrator(): Promise<string> {
  try {
    return await fs.readFile(path.join(AGENTS_DIR, "Orchestrator.md"), "utf8");
  } catch {
    return "";
  }
}

async function loadAgent(name: string): Promise<string | null> {
  const file = path.join(AGENTS_DIR, name, `${name}.md`);
  return fs.readFile(file, "utf8").catch(() => null);
}

const AGENT_NAMES = [
  "DailyReflectionAgent",
  "TaskTriageAgent",
  "FocusAgent",
  "HealthMonitorAgent",
  "AntiDopamineAgent",
  "StartupOpsAgent",
  "WeeklyReviewAgent",
  "AnalyticsAgent",
];

function pickAgent(message: string): string {
  const m = message.toLowerCase();
  if (/reflect|check.?in|journal|today/.test(m)) return "DailyReflectionAgent";
  if (/focus|next action|deep work|what should i do/.test(m)) return "FocusAgent";
  if (/health|sleep|workout|hydrat|mood/.test(m)) return "HealthMonitorAgent";
  if (/phone|reels|gaming|dopamine|discipline/.test(m)) return "AntiDopamineAgent";
  if (/startup|ship|client|product/.test(m)) return "StartupOpsAgent";
  if (/week|review|recap/.test(m)) return "WeeklyReviewAgent";
  if (/score|streak|analytic|number/.test(m)) return "AnalyticsAgent";
  return "TaskTriageAgent";
}

export async function POST(req: Request) {
  const { message } = (await req.json()) as { message: string };
  if (!message?.trim()) return NextResponse.json({ error: "empty message" }, { status: 400 });

  const chosen = pickAgent(message);
  const orchestrator = await loadOrchestrator();
  const agentDoc = await loadAgent(chosen);
  if (!agentDoc) return NextResponse.json({ error: `agent ${chosen} not found in vault` }, { status: 500 });

  const groqKey = process.env.GROQ_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (!groqKey && !anthropicKey) {
    return NextResponse.json({
      agent: chosen,
      reply: `[no LLM key configured]\n\nI would route this to **${chosen}**.\n\nDrop \`GROQ_API_KEY=...\` or \`ANTHROPIC_API_KEY=...\` into .env.local and restart \`npm run dev\` to enable real responses.`,
    });
  }

  const systemPrompt = `You are an agent running inside the FounderOS personal operating system for Ian.\n\nYou were selected by the Orchestrator from this routing table:\n\n${orchestrator}\n\nYou are specifically the ${chosen}. Follow the skill spec exactly:\n\n${agentDoc}\n\nRespond in the output format defined in your spec. Be terse. No motivational language.`;

  try {
    if (groqKey) {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${groqKey}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile",
          max_tokens: 1024,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok)
        return NextResponse.json(
          { agent: chosen, error: data?.error?.message ?? "Groq error" },
          { status: 500 }
        );
      const reply = data?.choices?.[0]?.message?.content ?? "(no response)";
      return NextResponse.json({ agent: chosen, reply });
    }

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": anthropicKey!,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-opus-4-7",
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: "user", content: message }],
      }),
    });
    const data = await res.json();
    if (!res.ok)
      return NextResponse.json(
        { agent: chosen, error: data?.error?.message ?? "LLM error" },
        { status: 500 }
      );
    const reply = data?.content?.[0]?.text ?? "(no response)";
    return NextResponse.json({ agent: chosen, reply });
  } catch (e) {
    return NextResponse.json(
      { agent: chosen, error: e instanceof Error ? e.message : "network error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ agents: AGENT_NAMES });
}
