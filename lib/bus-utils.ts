export const BUS_NAME_MAX_LENGTH = 80;
export const ROUTE_MAX_LENGTH = 120;
export const TIMING_MAX_LENGTH = 20;
export const ROUTE_SEPARATOR = "\u2192";

export function normalizeBusName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}

export function normalizeRoute(route: string) {
  const parts = route
    .split(ROUTE_SEPARATOR)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 2) {
    return `${parts[0]} ${ROUTE_SEPARATOR} ${parts[1]}`;
  }

  return route.trim().replace(/\s+/g, " ");
}

export function normalizeTiming(timing: string) {
  return timing.trim().toUpperCase().replace(/\s+/g, " ");
}

export function normalizeTimings(timings: string[]) {
  return timings.map(normalizeTiming).filter(Boolean);
}

export function serializeTimings(timings: string[]) {
  return JSON.stringify(normalizeTimings(timings));
}

export function parseStoredTimings(timings: string) {
  try {
    const parsed = JSON.parse(timings);

    if (Array.isArray(parsed)) {
      return normalizeTimings(
        parsed.filter((value): value is string => typeof value === "string")
      );
    }
  } catch {
    return normalizeTimings(
      timings.split(",").map((value) => value.trim())
    );
  }

  return normalizeTimings(
    timings.split(",").map((value) => value.trim())
  );
}

export function timingsMatch(storedTimings: string, candidateTimings: string[]) {
  const left = [...parseStoredTimings(storedTimings)].sort();
  const right = [...normalizeTimings(candidateTimings)].sort();

  if (left.length !== right.length) {
    return false;
  }

  return left.every((value, index) => value === right[index]);
}

export function buildRoute(from: string, to: string) {
  return `${from.trim()} ${ROUTE_SEPARATOR} ${to.trim()}`;
}
