import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const handler = NextAuth(authOptions);

// NextAuth reads the action (csrf, session, callback/...) from the route
// params, so the route context must always be forwarded to the handler.
type RouteContext = {
  params: Promise<{ nextauth: string[] }>;
};

function isCredentialsCallbackRequest(request: Request) {
  const pathname = new URL(request.url).pathname;

  return pathname.endsWith("/callback/credentials");
}

export async function GET(request: Request, context: RouteContext) {
  return handler(request, context);
}

export async function POST(request: Request, context: RouteContext) {
  if (isCredentialsCallbackRequest(request)) {
    const clientIp = getClientIp(request.headers);
    const rateLimitResult = checkRateLimit(
      `admin-login:${clientIp}`,
      5,
      15 * 60 * 1000
    );

    if (rateLimitResult.limited) {
      return NextResponse.json(
        {
          error: "Too many requests. Please try again later.",
          url: new URL("/login?error=RateLimit", request.url).toString(),
        },
        { status: 429 }
      );
    }
  }

  return handler(request, context);
}
