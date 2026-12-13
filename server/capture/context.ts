// These are mentions, never assertions about what the user decided or authorized.
const cues = [
  ["intent", /\b(?:goal|intent|objective|i want to|we want to|aim to)\b/],
  ["decision", /\b(?:decision|decided|agreed|we chose|we selected)\b/],
  ["constraint", /\b(?:constraints?|must|cannot|do not|don't|never|without)\b/],
  ["next step", /\b(?:next steps?|follow[ -]up|then we|after that)\b/],
] as const;

export function context(text: string, approved: string[]) {
  const mentions = cues
    .filter(([, re]) => re.test(text))
    .map(([label]) => label);
  const words = [...new Set(approved)];
  if (!words.length) return { reason: "noTopic" } as const;
  const limit = 12 - mentions.join(" ").split(" ").filter(Boolean).length;
  // Spread a long prompt's budget across its distinct topics, including the last.
  const selected =
    text.length > 2000 && words.length > limit
      ? Array.from(
          { length: limit },
          (_, i) => words[Math.round((i * (words.length - 1)) / (limit - 1))],
        )
      : words.slice(0, limit);
  return { summary: [...mentions, ...selected].join(" ") };
}
