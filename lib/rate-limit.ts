type RateLimitEntry = {
  count: number;
  resetAt: number;
};

type HeaderSource = Headers | Record<string, string | string[] | undefined>;

const store = new Map<string, RateLimitEntry>();

function readHeader(headers: HeaderSource, name: string) {
  if (headers instanceof Headers) {
    return headers.get(name) ?? undefined;
  }

  const value = headers[name];

  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export function getClientIp(headers: HeaderSource) {
  const forwardedFor = readHeader(headers, "x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() ?? "unknown";
  }

  const realIp = readHeader(headers, "x-real-ip");

  if (realIp) {
    return realIp;
  }

  const forwarded = readHeader(headers, "forwarded");

  if (forwarded) {
    const match = forwarded.match(/for="?([^;,\s"]+)/i);

    if (match?.[1]) {
      return match[1];
    }
  }

  return "unknown";
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
) {
  const now = Date.now();
  const existing = store.get(key);

  if (!existing || existing.resetAt <= now) {
    store.set(key, {
      count: 1,
      resetAt: now + windowMs,
    });

    return {
      limited: false,
      resetAt: now + windowMs,
    };
  }

  if (existing.count >= maxRequests) {
    return {
      limited: true,
      resetAt: existing.resetAt,
    };
  }

  existing.count += 1;

  return {
    limited: false,
    resetAt: existing.resetAt,
  };
}
