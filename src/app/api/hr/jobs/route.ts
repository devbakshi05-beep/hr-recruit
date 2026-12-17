import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const jobs = await prisma.job.findMany({
  orderBy: { createdAt: "desc" },
  include: { _count: { select: { applications: true } } },
});
  return NextResponse.json(jobs);
}

export async function POST(req: Request) {
  const { title, description, skills } = await req.json();
  if (!title || !description || !skills) {
    return NextResponse.json({ error: "All fields are required" }, { status: 400 });
  }
  const job = await prisma.job.create({ data: { title, description, skills } });
  await prisma.activityLog.create({ data: { action: `Job created: ${title}` } });
  return NextResponse.json(job, { status: 201 });
}