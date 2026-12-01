// Lightweight prompt injection detection
// Flags patterns commonly used to override system instructions

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /disregard\s+(your\s+)?(system\s+)?prompt/i,
  /you\s+are\s+now\s+(a\s+)?(?!telecentrix)/i,
  /act\s+as\s+(?!a\s+(sales|recruitment|management|client|public))/i,
  /forget\s+(everything|all)\s+(you\s+)?(were\s+)?told/i,
  /new\s+instructions?:/i,
  /system\s*:\s*you\s+are/i,
  /<\s*system\s*>/i,
  /\[INST\]/i,
  /###\s*instruction/i,
];

export function detectInjection(text: string): { flagged: boolean; reason?: string } {
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(text)) {
      return { flagged: true, reason: `Matched pattern: ${pattern.source}` };
    }
  }
  return { flagged: false };
}

// Strip any content that looks like injected system tags (including inner content)
export function sanitizeUserInput(text: string): string {
  return text
    .replace(/<system>[\s\S]*?<\/system>/gi, "")  // strip <system>...</system> and contents
    .replace(/<\/?system>/gi, "")                  // strip any remaining bare tags
    .replace(/\[INST\][\s\S]*?\[\/INST\]/gi, "")  // strip [INST]...[/INST] and contents
    .replace(/\[INST\]|\[\/INST\]/gi, "")
    .replace(/###\s*instruction[s]?/gi, "")
    .trim();
}
