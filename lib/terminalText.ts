/** Renders terminal control characters as visible text instead of executable sequences. */
export function terminalSafeText(value: string): string {
  return Array.from(value, (character) => {
    const codePoint = character.codePointAt(0)!;
    const isControl = codePoint <= 0x1f || (codePoint >= 0x7f && codePoint <= 0x9f);
    return isControl ? `\\u${codePoint.toString(16).padStart(4, "0")}` : character;
  }).join("");
}
