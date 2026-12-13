// Increment when the collector's capture policy changes. Older counters stay separate.
export const collector = 2;
export const promptLimit = 16_000;
export const bands = ["upTo2k", "to8k", "to16k", "over16k"] as const;

export const reasons = [
  "noTopic",
  "unsupportedTool",
  "longPrompt",
  "emptyPrompt",
  "privacy",
  "invalidMetadata",
] as const;
export type SkipReason = (typeof reasons)[number];
