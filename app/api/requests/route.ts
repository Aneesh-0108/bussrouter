import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  BUS_NAME_MAX_LENGTH,
  ROUTE_MAX_LENGTH,
  ROUTE_SEPARATOR,
  TIMING_MAX_LENGTH,
  normalizeBusName,
  normalizeRoute,
  normalizeTimings,
  serializeTimings,
  timingsMatch,
} from "@/lib/bus-utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

type BusRequestInput = {
  name: string;
  route: string;
  timings: string[];
};

const TOO_MANY_REQUESTS_MESSAGE = "Too many requests. Please try again later.";

async function findDuplicateBus(
  name: string,
  route: string,
  timings: string[]
) {
  const matchingBuses = await prisma.bus.findMany({
    where: {
      name,
      route,
    },
  });

  return matchingBuses.find((bus) => timingsMatch(bus.timings, timings));
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request.headers);
    const rateLimitResult = checkRateLimit(
      `bus-submission:${clientIp}`,
      5,
      10 * 60 * 1000
    );

    if (rateLimitResult.limited) {
      return NextResponse.json(
        { error: TOO_MANY_REQUESTS_MESSAGE },
        { status: 429 }
      );
    }

    const body: BusRequestInput = await request.json();
    const normalizedName = normalizeBusName(body.name ?? "");
    const normalizedRoute = normalizeRoute(body.route ?? "");
    const normalizedTimings = Array.isArray(body.timings)
      ? normalizeTimings(body.timings)
      : [];
    const uniqueTimings = Array.from(new Set(normalizedTimings));

    if (!normalizedName) {
      return NextResponse.json(
        { error: "Bus name is required." },
        { status: 400 }
      );
    }

    if (normalizedName.length > BUS_NAME_MAX_LENGTH) {
      return NextResponse.json(
        { error: `Bus name must be ${BUS_NAME_MAX_LENGTH} characters or fewer.` },
        { status: 400 }
      );
    }

    if (!normalizedRoute || !normalizedRoute.includes(ROUTE_SEPARATOR)) {
      return NextResponse.json(
        { error: "Route is required." },
        { status: 400 }
      );
    }

    if (normalizedRoute.length > ROUTE_MAX_LENGTH) {
      return NextResponse.json(
        { error: `Route must be ${ROUTE_MAX_LENGTH} characters or fewer.` },
        { status: 400 }
      );
    }

    if (normalizedTimings.length === 0) {
      return NextResponse.json(
        { error: "At least one timing is required." },
        { status: 400 }
      );
    }

    if (uniqueTimings.length !== normalizedTimings.length) {
      return NextResponse.json(
        { error: "Duplicate timings are not allowed." },
        { status: 400 }
      );
    }

    if (normalizedTimings.some((timing) => timing.length > TIMING_MAX_LENGTH)) {
      return NextResponse.json(
        { error: "One or more timings are too long." },
        { status: 400 }
      );
    }

    const existingBus = await findDuplicateBus(
      normalizedName,
      normalizedRoute,
      normalizedTimings
    );

    if (existingBus) {
      return NextResponse.json(
        { error: "This bus already exists." },
        { status: 409 }
      );
    }

    const matchingPendingRequests = await prisma.request.findMany({
      where: {
        name: normalizedName,
        route: normalizedRoute,
        status: "pending",
      },
    });

    const duplicatePending = matchingPendingRequests.find((req) =>
      timingsMatch(req.timings, normalizedTimings)
    );

    if (duplicatePending) {
      return NextResponse.json(
        { error: "This request is already pending review." },
        { status: 409 }
      );
    }

    const createdRequest = await prisma.request.create({
      data: {
        name: normalizedName,
        route: normalizedRoute,
        timings: serializeTimings(normalizedTimings),
        status: "pending",
      },
    });

    console.log("Saved request:", createdRequest);

    return NextResponse.json({ message: "Request saved" }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/requests:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const requests = await prisma.request.findMany({
      where: {
        status: "pending",
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(requests, {
      status: 200,
    });
  } catch (error) {
    console.error("Error fetching requests:", error);

    return NextResponse.json(
      { error: "Failed to fetch requests" },
      { status: 500 }
    );
  }
}
