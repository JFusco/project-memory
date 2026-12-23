// Accept one quoted, literal Node selector. No shell expansion, workspace
// dispatch, package imports, configuration evaluation or generated patterns.
const command =
  /^node(?: --disable-warning=ExperimentalWarning)? --test (['"])(tests?(?:\/unit)?)\/(\*\*\/)?\*(\.test\.(?:ts|js|mjs|cjs))\1$/;

export function testDescriptor(manifest: unknown) {
  if (!manifest || typeof manifest !== "object" || !("scripts" in manifest))
    return;
  const scripts = manifest.scripts;
  if (!scripts || typeof scripts !== "object" || !("test" in scripts)) return;
  const script = scripts.test;
  if (typeof script !== "string" || script.length > 128) return;
  const match = command.exec(script);
  if (!match) return;
  const [, , directory, deep, suffix] = match;
  return { directory, suffix, recursive: !!deep };
}
