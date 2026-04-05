import { NextRequest } from "next/server";
import { getAnthropicClient } from "@/lib/ai/client";
import { SYSTEM_PROMPT, buildUserPrompt } from "@/lib/ai/prompts";
import type { RawListingData } from "@/lib/scraper/types";
import type { ScoreResult } from "@/lib/scoring/types";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  let scoreResult: ScoreResult;
  let rawData: RawListingData;

  try {
    const body = await req.json();
    scoreResult = body.scoreResult as ScoreResult;
    rawData = body.rawData as RawListingData;
    if (!scoreResult || !rawData) throw new Error("missing fields");
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const client = getAnthropicClient();
  const userPrompt = buildUserPrompt(scoreResult, rawData);

  const stream = await client.messages.stream({
    model: "claude-opus-4-6",
    max_tokens: 2000,
    system: [
      {
        type: "text",
        text: SYSTEM_PROMPT,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        cache_control: { type: "ephemeral" } as any,
      },
    ],
    messages: [{ role: "user", content: userPrompt }],
  });

  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          if (
            chunk.type === "content_block_delta" &&
            chunk.delta.type === "text_delta"
          ) {
            controller.enqueue(new TextEncoder().encode(chunk.delta.text));
          }
        }
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
      "X-Accel-Buffering": "no",
    },
  });
}
