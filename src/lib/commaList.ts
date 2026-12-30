export function parseCommaList(text: string): string[] {
  const items = text
    .split(",")
    .map((item) => item.trim().replace(/\s+/g, " "))
    .filter(Boolean);
  return [...new Set(items)];
}

export function formatCommaList(items?: string[] | null): string {
  return (items ?? []).join(", ");
}
