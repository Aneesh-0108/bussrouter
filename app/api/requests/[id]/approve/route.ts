import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

function isAuthorized(request: NextRequest) {
  const adminSecret = process.env.ADMIN_SECRET;
  const providedKey = request.nextUrl.searchParams.get("key");

  return Boolean(adminSecret) && providedKey === adminSecret;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const approvedBus = await prisma.$transaction(async (tx) => {
      const busRequest = await tx.request.findUnique({
        where: { id },
      });

      if (!busRequest) {
        return null;
      }

      const bus = await tx.bus.create({
        data: {
          name: busRequest.name,
          route: busRequest.route,
          timings: busRequest.timings,
        },
      });

      await tx.request.delete({
        where: { id },
      });

      return bus;
    });

    if (!approvedBus) {
      return NextResponse.json(
        { error: "Request not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Request approved", bus: approvedBus },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error approving request:", error);
    return NextResponse.json(
      { error: "Failed to approve request" },
      { status: 500 }
    );
  }
}
