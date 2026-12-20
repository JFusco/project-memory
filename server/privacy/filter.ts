const prohibited =
  /(?:(?:gh[pousr]_|github_pat_|sk-(?:proj-)?)[\w-]{20,}|[a-z][\w+.-]*:\/\/[^\s/?#@]*:[^\s/?#@]*@|AKIA[A-Z0-9]{16}|(?:^|[^a-z])(?:authorization|bearer|password|passwd|credential|token|secret|cookie|api[_ -]?key|access[_ -]?key|transcript|reasoning|chain.of.thought|private.key|auth\.json|id_rsa)(?:$|[^a-z])|\.env|\.ssh|\/Users\/|https?:\/\/\S+[@?]|[A-Za-z0-9_+/-]{32,}|[\p{Cc}\p{Cf}])/iu;
const assignmentLabel =
  /(?<![\p{L}\p{N}_.-])([\p{L}\p{N}_.-]+(?: key)?)["']?\s*[:=]/giu;
const credentialLabel =
  /(?:^|[ ._-])(?:(?:token|secret|password|passwd|pwd|credential|authorization|cookie|bearer|(?:api|access|private)[ ._-]?key)(?=$|[ ._-])|(?:passphrase|(?:encryption|master)[ ._-]?key)$)|[^ ._-][ ._-]+pass$/i;

function hasCredentialAssignment(value: string) {
  for (const [, label] of value.matchAll(assignmentLabel)) {
    const words = label.replace(
      /[\p{Ll}\p{N}](?=\p{Lu})|\p{Lu}(?=\p{Lu}\p{Ll})/gu,
      "$& ",
    );
    if (credentialLabel.test(words)) return true;
  }
  return false;
}

export const textLimit = 500;
export function clean(value: unknown, max = textLimit) {
  if (typeof value !== "string" || !value.trim() || value.length > max)
    throw Error("Rejected input");
  const normalized = value.normalize("NFKC");
  if (prohibited.test(normalized) || hasCredentialAssignment(normalized))
    throw Error("Rejected input");
  return value.trim();
}
export function slug(value: unknown) {
  const name = clean(value, 60);
  if (!/^[a-z0-9][a-z0-9.-]*$/i.test(name)) throw Error("Invalid name");
  return name;
}
export function exact(value: unknown) {
  if (typeof value !== "string" || !/^[a-f0-9-]{36}$/.test(value))
    throw Error("Expected exact ID");
  return value;
}
export function fields(input: unknown, allowed: string[]) {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    Object.keys(input).some((key) => !allowed.includes(key))
  )
    throw Error("Invalid fields");
  return input as Record<string, unknown>;
}
