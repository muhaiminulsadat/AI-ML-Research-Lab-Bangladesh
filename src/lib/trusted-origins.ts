type Env = Record<string, string | undefined>;

const DEV_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001"];

const hasWwwTwin = (hostname: string) =>
  !/^[\d.]+$/.test(hostname) &&
  (hostname.startsWith("www.") || hostname.split(".").length === 2);

export function toOrigins(value: string | undefined): string[] {
  const raw = value?.trim().replace(/^["']|["']$/g, "");
  if (!raw) return [];
  if (raw.includes("*")) return [raw];

  try {
    const url = new URL(raw);
    if (!hasWwwTwin(url.hostname)) return [url.origin];

    const twin = new URL(url.origin);
    twin.hostname = url.hostname.startsWith("www.")
      ? url.hostname.slice(4)
      : `www.${url.hostname}`;
    return [url.origin, twin.origin];
  } catch {
    return [];
  }
}

export function buildTrustedOrigins(env: Env): string[] {
  const configured = [
    env.NEXT_PUBLIC_BASE_URL,
    env.BETTER_AUTH_URL,
    ...(env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",") ?? []),
  ];
  const dev = env.NODE_ENV !== "production" ? DEV_ORIGINS : [];

  return [...new Set([...configured.flatMap(toOrigins), ...dev])];
}
