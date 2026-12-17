import { NextRequest, NextResponse } from "next/server";

export function proxy(req: NextRequest) {
  const header = req.headers.get("authorization");
  if (header?.startsWith("Basic ")) {
    const decoded = atob(header.slice(6));
    const i = decoded.indexOf(":");
    const user = decoded.slice(0, i);
    const pass = decoded.slice(i + 1);
    if (user === "hr" && pass === process.env.HR_PASSWORD) return NextResponse.next();
  }
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="HR"' },
  });
}

export const config = { matcher: ["/hr/:path*", "/api/hr/:path*"] };