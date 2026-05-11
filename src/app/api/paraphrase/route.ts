import { NextResponse } from "next/server";

const MODES = ["standard", "fluency", "formal", "creative", "shorten", "expand"] as const;
const MAX_INPUT_LENGTH = 5000;
const DEFAULT_MODEL = "openai/gpt-5.2";

type ParaphraseMode = (typeof MODES)[number];

type ParaphraseRequest = {
  text?: unknown;
  mode?: unknown;
  tone?: unknown;
  strength?: unknown;
};

type OpenRouterResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  model?: string;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
  error?: {
    message?: string;
  };
};

function isMode(value: unknown): value is ParaphraseMode {
  return typeof value === "string" && MODES.includes(value as ParaphraseMode);
}

function buildInstruction(mode: ParaphraseMode, tone: string, strength: number) {
  const modeGuidance: Record<ParaphraseMode, string> = {
    standard: "Rewrite for clear, natural wording while preserving the original meaning.",
    fluency: "Improve flow, grammar, clarity, and readability while preserving meaning.",
    formal: "Rewrite in a professional, polished, formal style.",
    creative: "Rewrite with more expressive language while keeping the core meaning intact.",
    shorten: "Make the text more concise without losing important meaning.",
    expand: "Expand the text with helpful clarity and detail without adding unsupported facts.",
  };

  return [
    "You are a careful paraphrasing assistant.",
    modeGuidance[mode],
    `Use a ${tone.toLowerCase()} tone.`,
    `Rewrite strength is ${strength} out of 5, where 1 means minimal wording changes and 5 means substantial rephrasing.`,
    "Return only the rewritten text. Do not include labels, notes, markdown fences, or explanations.",
  ].join(" ");
}

export async function POST(request: Request) {
  let body: ParaphraseRequest;

  try {
    body = (await request.json()) as ParaphraseRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  const mode = isMode(body.mode) ? body.mode : "standard";
  const tone = typeof body.tone === "string" && body.tone.trim() ? body.tone.trim() : "Neutral";
  const rawStrength = typeof body.strength === "number" ? body.strength : 3;
  const strength = Math.min(5, Math.max(1, Math.round(rawStrength)));

  if (!text) {
    return NextResponse.json({ error: "Enter text to paraphrase." }, { status: 400 });
  }

  if (text.length > MAX_INPUT_LENGTH) {
    return NextResponse.json(
      { error: `Text is too long. Keep it under ${MAX_INPUT_LENGTH.toLocaleString()} characters.` },
      { status: 413 },
    );
  }

  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENROUTER_API_KEY is not configured on the server." },
      { status: 500 },
    );
  }

  const model = process.env.OPENROUTER_MODEL || DEFAULT_MODEL;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        ...(process.env.OPENROUTER_SITE_URL ? { "HTTP-Referer": process.env.OPENROUTER_SITE_URL } : {}),
        ...(process.env.OPENROUTER_APP_NAME ? { "X-OpenRouter-Title": process.env.OPENROUTER_APP_NAME } : {}),
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: buildInstruction(mode, tone, strength),
          },
          {
            role: "user",
            content: text,
          },
        ],
        temperature: Math.min(1, 0.25 + strength * 0.1),
        max_tokens: 1800,
      }),
    });

    const data = (await response.json()) as OpenRouterResponse;

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error?.message || "OpenRouter could not complete the request." },
        { status: response.status },
      );
    }

    const output = data.choices?.[0]?.message?.content?.trim();

    if (!output) {
      return NextResponse.json({ error: "OpenRouter returned an empty response." }, { status: 502 });
    }

    return NextResponse.json({
      output,
      model: data.model || model,
      usage: data.usage
        ? {
            promptTokens: data.usage.prompt_tokens,
            completionTokens: data.usage.completion_tokens,
            totalTokens: data.usage.total_tokens,
          }
        : undefined,
    });
  } catch {
    return NextResponse.json({ error: "Unable to reach OpenRouter. Try again shortly." }, { status: 502 });
  }
}
