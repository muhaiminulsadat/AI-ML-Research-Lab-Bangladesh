export const REFERENCE_PREFIX = "RCT";

export function formatReferenceCode(year: number, sequence: number) {
  if (!Number.isInteger(year) || !Number.isInteger(sequence) || sequence < 1) {
    throw new Error("Invalid reference code input.");
  }
  const yy = String(year % 100).padStart(2, "0");
  return `${REFERENCE_PREFIX}-${yy}-${String(sequence).padStart(4, "0")}`;
}
