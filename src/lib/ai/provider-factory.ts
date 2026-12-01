import type { AiProvider } from "./types";
import { OpenAiProvider } from "./openai-provider";

export function getAiProvider(provider = "openai", model?: string): AiProvider {
  const key = process.env.OPENAI_API_KEY ?? "";

  switch (provider) {
    case "openai":
    default:
      return new OpenAiProvider(key, model ?? "gpt-4o-mini");
  }
}
