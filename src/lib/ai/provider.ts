import { GoogleGenAI } from "@google/genai";
import type { z } from "zod";
import {
  AI_CONFIG,
  getProviderKey,
  hasProviderKey,
  type AIProviderId,
} from "./config";

export interface StructuredAIResult<T> {
  data: T;
  providerUsed: AIProviderId;
  modelUsed: string;
  didFallback: boolean;
  fallbackReason?: string;
  durationMs: number;
}

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

async function callGeminiRaw(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const apiKey = getProviderKey("gemini");
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in .env.local.");
  }

  const client = new GoogleGenAI({ apiKey });
  const response = await client.models.generateContent({
    model: AI_CONFIG.gemini.model,
    contents: `${userPrompt}\n\nRespond with STRICT valid JSON only.`,
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      temperature: 0.2,
    },
  });

  const text = response.text;
  if (!text || !text.trim()) {
    throw new Error("Gemini returned an empty response.");
  }
  return text;
}

async function callGroqRaw(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const apiKey = getProviderKey("groq");
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured in .env.local.");
  }

  const isXai = apiKey.startsWith("xai-");
  const baseUrl = isXai ? "https://api.x.ai/v1" : AI_CONFIG.groq.baseUrl;
  const model = isXai ? "grok-4.7" : AI_CONFIG.groq.model;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_CONFIG.timeoutMs);

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `${systemPrompt}\nAlways respond with strict valid JSON only — no markdown, no commentary.`,
          },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(
        `Groq API error (${res.status}): ${errText.slice(0, 220) || res.statusText}`
      );
    }

    const payload = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content || !content.trim()) {
      throw new Error("Groq returned an empty response.");
    }
    return content;
  } finally {
    clearTimeout(timeout);
  }
}

async function runProviderWithRetry<T>(
  provider: AIProviderId,
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodType<T>
): Promise<{ data: T; modelUsed: string }> {
  const modelUsed =
    provider === "gemini" ? AI_CONFIG.gemini.model : AI_CONFIG.groq.model;

  let lastError: unknown = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw =
        provider === "gemini"
          ? await callGeminiRaw(systemPrompt, userPrompt)
          : await callGroqRaw(systemPrompt, userPrompt);

      const jsonText = extractJsonText(raw);
      const parsed = JSON.parse(jsonText);
      const validated = schema.parse(parsed);
      return { data: validated, modelUsed };
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`${provider} request failed.`);
}

export async function generateStructuredJSON<T>(params: {
  preferredProvider: AIProviderId;
  systemPrompt: string;
  userPrompt: string;
  schema: z.ZodType<T>;
}): Promise<StructuredAIResult<T>> {
  const { preferredProvider, systemPrompt, userPrompt, schema } = params;
  const fallbackProvider: AIProviderId =
    preferredProvider === "gemini" ? "groq" : "gemini";
  const startedAt = Date.now();

  const hasPrimary = hasProviderKey(preferredProvider);
  const hasFallback = hasProviderKey(fallbackProvider);

  if (!hasPrimary && !hasFallback) {
    throw new Error(
      "No AI provider API keys are configured. Add GEMINI_API_KEY and/or GROQ_API_KEY to your .env.local file and restart the server."
    );
  }

  let primaryErrorMsg: string | undefined;

  if (hasPrimary) {
    try {
      const result = await runProviderWithRetry(
        preferredProvider,
        systemPrompt,
        userPrompt,
        schema
      );
      return {
        data: result.data,
        providerUsed: preferredProvider,
        modelUsed: result.modelUsed,
        didFallback: false,
        durationMs: Date.now() - startedAt,
      };
    } catch (err) {
      primaryErrorMsg =
        err instanceof Error ? err.message : `${preferredProvider} failed`;
    }
  } else {
    primaryErrorMsg = `${preferredProvider.toUpperCase()}_API_KEY not configured`;
  }

  if (!hasFallback) {
    throw new Error(
      `Primary provider (${preferredProvider}) failed: ${primaryErrorMsg}. Fallback provider (${fallbackProvider}) key is not configured.`
    );
  }

  try {
    const result = await runProviderWithRetry(
      fallbackProvider,
      systemPrompt,
      userPrompt,
      schema
    );
    return {
      data: result.data,
      providerUsed: fallbackProvider,
      modelUsed: result.modelUsed,
      didFallback: true,
      fallbackReason: primaryErrorMsg,
      durationMs: Date.now() - startedAt,
    };
  } catch (fallbackErr) {
    const fbMsg =
      fallbackErr instanceof Error
        ? fallbackErr.message
        : `${fallbackProvider} failed`;
    throw new Error(
      `Both AI providers failed. ${preferredProvider}: ${primaryErrorMsg} | ${fallbackProvider}: ${fbMsg}`
    );
  }
}
