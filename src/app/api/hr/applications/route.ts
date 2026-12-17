import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function GET() {
  const apps = await prisma.application.findMany({
    orderBy: { createdAt: "desc" },
    omit: { resumeText: true, resumeFile: true },
    include: { candidate: true, job: true, calls: { orderBy: { createdAt: "desc" } } },
  });
  return NextResponse.json(apps);
}