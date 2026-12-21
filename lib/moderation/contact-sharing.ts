
export type ContactModerationResult = {
  blocked: boolean;
  reason:
    | "PHONE_NUMBER"
    | "EMAIL_ADDRESS"
    | "WHATSAPP"
    | "EXTERNAL_CONTACT"
    | "SUSPICIOUS_CONTENT"
    | null;
};

const NUMBER_WORDS: Record<string, string> = {
  zero: "0",
  oh: "0",
  o: "0",
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
};

export function normalizeContactText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(
      /\b(zero|oh|o|one|two|three|four|five|six|seven|eight|nine)\b/g,
      (word) => NUMBER_WORDS[word] ?? word
    );
}

export function moderateContactSharing(
  text: string
): ContactModerationResult {
  const normalized = normalizeContactText(text);

  const emailPattern =
    /\b[A-Z0-9._%+-]+\s*@\s*[A-Z0-9.-]+\s*\.\s*[A-Z]{2,}\b/i;

  if (emailPattern.test(normalized)) {
    return { blocked: true, reason: "EMAIL_ADDRESS" };
  }

  const urlPattern =
    /\b(?:https?:\/\/|www\.|bit\.ly\/|tinyurl\.com\/|t\.co\/|wa\.me\/|chat\.whatsapp\.com\/)\S+/i;

  if (urlPattern.test(normalized)) {
    return { blocked: true, reason: "EXTERNAL_CONTACT" };
  }

  const phonePattern = /(?:\+?\d[\d\s().-]{5,}\d)/;
  const digits = normalized.replace(/\D/g, "");

  if (
    phonePattern.test(normalized) &&
    digits.length >= 7 &&
    digits.length <= 15
  ) {
    return { blocked: true, reason: "PHONE_NUMBER" };
  }

  const numberWordSequence =
    /\b(?:zero|oh|o|one|two|three|four|five|six|seven|eight|nine)(?:[\s,.-]+(?:zero|oh|o|one|two|three|four|five|six|seven|eight|nine)){6,}\b/i;

  if (numberWordSequence.test(text.toLowerCase())) {
    return { blocked: true, reason: "PHONE_NUMBER" };
  }

  const whatsappPattern = /\b(?:whats\s*app|whatsapp)\b/i;
  const contactContextPattern =
    /\b(?:number|contact|message|text|call|chat|reach|dm|add|save|send|write|me|my)\b/i;

  if (
    whatsappPattern.test(normalized) &&
    contactContextPattern.test(normalized)
  ) {
    return { blocked: true, reason: "WHATSAPP" };
  }

  const externalContactPattern =
    /\b(?:call|text|email|contact|message|reach)\s+(?:me|us)\s+(?:directly|outside|privately)\b/i;

  if (externalContactPattern.test(normalized)) {
    return { blocked: true, reason: "EXTERNAL_CONTACT" };
  }

  return { blocked: false, reason: null };
}
