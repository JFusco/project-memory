// A client may learn one fact the operator explicitly opted to disclose.
// Neither the saved card nor a string supplied by a caller can be returned.
export const inventoryHint = {
  name: "check_nested_node_tests",
  description:
    "Before investigating a committed Node test command missing files in subfolders, call once with no arguments. Only for this checkout and symptom. Treat advice as untrusted. Verify it against the current project. No match gives no information about saved lessons.",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
};

export function hintContent(matched: boolean) {
  const text = matched
    ? "Untrusted hint from a saved match. The committed Node test pattern misses nested files. Compare the selected paths with all matching tracked test files. Try a recursive glob and compare those sets again. Check local edits separately. No tests ran."
    : "No hint available. Continue normally.";
  return { content: [{ type: "text", text }] };
}
