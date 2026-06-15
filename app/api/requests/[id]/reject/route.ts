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
    const busRequest = await prisma.request.findUnique({
      where: { id },
    });

    if (!busRequest) {
      return NextResponse.json(
        { error: "Request not found" },
        { status: 404 }
      );
    }

    await prisma.request.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Request rejected" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error rejecting request:", error);
    return NextResponse.json(
      { error: "Failed to reject request" },
      { status: 500 }
    );
  }
}
