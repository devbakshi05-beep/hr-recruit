import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { scoreResume } from "@/lib/ai";

export const maxDuration = 60;

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const app = await prisma.application.findUnique({
    where: { id },
    include: { job: true, candidate: true },
  });
  if (!app) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    const r = await scoreResume(app.job, app.resumeText);
    await prisma.application.update({
      where: { id },
      data: {
        score: r.score,
        strengths: r.strengths,
        missing: r.missing,
        recommendation: r.recommendation,
        skills: r.skills,
        experience: r.experience,
        education: r.education,
        status: app.status === "APPLIED" ? "SCORED" : app.status,
      },
    });
    await prisma.activityLog.create({ data: { action: `AI scored ${app.candidate.name}: ${r.score}/100` } });
    return NextResponse.json(r);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}