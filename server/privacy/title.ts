import { clean } from "./filter.ts";

// Accept a short proposed label, never construct one from private content.
// A syntactically valid title remains untrusted text.
export function title(value: unknown) {
  const label = clean(value, 56);
  if (
    label !== value ||
    !/^[\p{L}][\p{L}\p{N}]*(?: [\p{L}\p{N}]+){0,7}$/u.test(label)
  )
    throw Error("Unavailable title");
  return label;
}
