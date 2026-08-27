import { NextRequest, NextResponse } from "next/server";

const LYZR_API_URL = "https://agent-prod.studio.lyzr.ai/v3/inference/chat/";

function extractResponseText(data: unknown): string {
  if (!data || typeof data !== "object") return "";

  const values = ["response", "message", "output", "reply", "answer", "content", "text"];
  for (const key of values) {
    const value = (data as Record<string, unknown>)[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (Array.isArray(value)) {
      const text = value.find((item) => typeof item === "string" && item.trim());
      if (typeof text === "string") return text.trim();
    }
  }

  return "";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const sessionId = typeof body?.sessionId === "string" && body.sessionId.trim() ? body.sessionId.trim() : undefined;
    const apiKey = process.env.LYZR_API_KEY;
    const agentId = process.env.LYZR_AGENT_ID;
    const userId = process.env.LYZR_USER_ID;

    if (!message) return NextResponse.json({ error: "Message is required." }, { status: 400 });
    if (!apiKey || !agentId || !userId) {
      return NextResponse.json({ error: "The research service is not configured." }, { status: 500 });
    }

    const resolvedSessionId = sessionId || `${agentId}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
    const response = await fetch(LYZR_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey },
      body: JSON.stringify({ user_id: userId, agent_id: agentId, session_id: resolvedSessionId, message }),
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      console.error("Lyzr API returned status", response.status);
      return NextResponse.json({ error: "The research agent could not process your request." }, { status: 502 });
    }

    const responseText = extractResponseText(await response.json());
    if (!responseText) return NextResponse.json({ error: "The research agent returned an empty response." }, { status: 502 });
    return NextResponse.json({ response: responseText, sessionId: resolvedSessionId });
  } catch (error) {
    console.error("Chat API error", error);
    return NextResponse.json({ error: "Unable to reach the research agent right now." }, { status: 500 });
  }
}
