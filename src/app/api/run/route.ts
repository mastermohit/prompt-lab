import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL_PRICING: Record<
  string,
  {
    inputPerMillion: number;
    outputPerMillion: number;
  }
> = {
  "claude-sonnet-4-6": {
    inputPerMillion: 3,
    outputPerMillion: 15,
  },
  "claude-haiku-4-5": {
    inputPerMillion: 1,
    outputPerMillion: 5,
  },
};

function estimateCost(model: string, inputTokens = 0, outputTokens = 0) {
  const pricing = MODEL_PRICING[model];

  if (!pricing) return undefined;

  return Number(
    (
      (inputTokens / 1_000_000) * pricing.inputPerMillion +
      (outputTokens / 1_000_000) * pricing.outputPerMillion
    ).toFixed(6),
  );
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      {
        error: "Missing ANTHROPIC_API_KEY in the server environment.",
      },
      { status: 500 },
    );
  }

  const body = (await request.json()) as {
    model?: string;
    systemPrompt?: string;
    userPrompt?: string;
  };

  if (!body.model || !body.systemPrompt || !body.userPrompt) {
    return NextResponse.json(
      {
        error: "Model, system prompt, and user prompt are required.",
      },
      { status: 400 },
    );
  }

  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const encoder = new TextEncoder();
  const startedAt = Date.now();

  const stream = new ReadableStream({
    async start(controller) {
      let inputTokens: number | undefined;
      let outputTokens: number | undefined;

      try {
        const anthropicStream = await anthropic.messages.create({
          model: body.model!,
          system: body.systemPrompt!,
          messages: [
            {
              role: "user",
              content: body.userPrompt!,
            },
          ],
          max_tokens: 2048,
          stream: true,
        });

        for await (const event of anthropicStream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(
              encoder.encode(
                `${JSON.stringify({
                  type: "delta",
                  text: event.delta.text,
                })}\n`,
              ),
            );
          }

          if (event.type === "message_start") {
            inputTokens = event.message.usage.input_tokens;
            outputTokens = event.message.usage.output_tokens;
          }

          if (event.type === "message_delta" && event.usage) {
            inputTokens = event.usage.input_tokens;
            outputTokens = event.usage.output_tokens;
          }
        }

        const latencyMs = Date.now() - startedAt;
        const estimatedCost = estimateCost(body.model!, inputTokens, outputTokens);

        controller.enqueue(
          encoder.encode(
            `${JSON.stringify({
              type: "meta",
              usage: {
                inputTokens,
                outputTokens,
                latencyMs,
                estimatedCost,
              },
            })}\n`,
          ),
        );
        controller.enqueue(encoder.encode(`${JSON.stringify({ type: "done" })}\n`));
        controller.close();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Anthropic streaming failed.";

        controller.enqueue(
          encoder.encode(
            `${JSON.stringify({
              type: "error",
              error: message,
            })}\n`,
          ),
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
