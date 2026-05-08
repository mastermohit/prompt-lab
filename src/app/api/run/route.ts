import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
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
  "gpt-4o": {
    inputPerMillion: 2.5,
    outputPerMillion: 10,
  },
  "gpt-4.1-mini": {
    inputPerMillion: 0.4,
    outputPerMillion: 1.6,
  },
};

const PROVIDERS: Record<string, "anthropic" | "openai"> = {
  "claude-sonnet-4-6": "anthropic",
  "claude-haiku-4-5": "anthropic",
  "gpt-4o": "openai",
  "gpt-4.1-mini": "openai",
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

  const provider = PROVIDERS[body.model];
  if (!provider) {
    return NextResponse.json(
      {
        error: `Unsupported model: ${body.model}.`,
      },
      { status: 400 },
    );
  }

  if (provider === "anthropic" && !process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      {
        error: "Missing ANTHROPIC_API_KEY in the server environment.",
      },
      { status: 500 },
    );
  }

  if (provider === "openai" && !process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      {
        error: "Missing OPENAI_API_KEY in the server environment.",
      },
      { status: 500 },
    );
  }

  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const encoder = new TextEncoder();
  const startedAt = Date.now();

  function emit(controller: ReadableStreamDefaultController, payload: object) {
    controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
  }

  const stream = new ReadableStream({
    async start(controller) {
      try {
        let inputTokens: number | undefined;
        let outputTokens: number | undefined;

        if (provider === "anthropic") {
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
              emit(controller, {
                type: "delta",
                text: event.delta.text,
              });
            }

            if (event.type === "message_start") {
              inputTokens = event.message.usage.input_tokens ?? undefined;
              outputTokens = event.message.usage.output_tokens ?? undefined;
            }

            if (event.type === "message_delta" && event.usage) {
              inputTokens = event.usage.input_tokens ?? undefined;
              outputTokens = event.usage.output_tokens ?? undefined;
            }
          }
        }

        if (provider === "openai") {
          const openaiStream = openai.responses.stream({
            model: body.model!,
            instructions: body.systemPrompt!,
            input: body.userPrompt!,
            max_output_tokens: 2048,
          });

          for await (const event of openaiStream) {
            if (event.type === "response.output_text.delta") {
              emit(controller, {
                type: "delta",
                text: event.delta,
              });
            }
          }

          const finalResponse = await openaiStream.finalResponse();
          inputTokens = finalResponse.usage?.input_tokens;
          outputTokens = finalResponse.usage?.output_tokens;
        }

        const latencyMs = Date.now() - startedAt;
        const estimatedCost = estimateCost(body.model!, inputTokens, outputTokens);

        emit(controller, {
          type: "meta",
          usage: {
            inputTokens,
            outputTokens,
            latencyMs,
            estimatedCost,
          },
        });
        emit(controller, { type: "done" });
        controller.close();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Model streaming failed.";

        emit(controller, {
          type: "error",
          error: message,
        });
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
