/** Return the six-digit card color, or undefined while the field is invalid. */
export function normalizeHexColor(value: string): string | undefined {
  return /^#?[0-9a-fA-F]{6}$/.test(value) ? value.replace(/^#/, "") : undefined;
}
