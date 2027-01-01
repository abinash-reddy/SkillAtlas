/**
 * Central AI model configuration for SkillAtlas.
 * Edit model names here to swap providers/versions across the entire app.
 */
export const AI_CONFIG = {
  gemini: {
    model: process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash",
    providerLabel: "Google Gemini",
  },
  groq: {
    model: process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-120b",
    baseUrl: "https://api.groq.com/openai/v1",
    providerLabel: "Groq",
  },
  timeoutMs: 45_000,
} as const;

export type AIProviderId = "gemini" | "groq";

export function getProviderKey(provider: AIProviderId): string | undefined {
  if (provider === "gemini") {
    const key = process.env.GEMINI_API_KEY?.trim();
    if (!key || key === "your_gemini_api_key_here") return undefined;
    return key;
  }
  const key = (
    process.env.GROQ_API_KEY ||
    process.env.GROK_API_KEY ||
    ""
  ).trim();
  if (
    !key ||
    key === "your_groq_api_key_here" ||
    key === "your_grok_api_key_here"
  ) {
    return undefined;
  }
  return key;
}

export function hasProviderKey(provider: AIProviderId): boolean {
  return Boolean(getProviderKey(provider));
}
