import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { makeQuestions } from "@/lib/ai";

export const maxDuration = 60;

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const app = await prisma.application.findUnique({
    where: { id },
    include: { job: true, candidate: true },
  });
  if (!app) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!app.candidate.callConsent) {
    return NextResponse.json({ error: "Candidate has not given call consent" }, { status: 400 });
  }
  try {
    const questions = await makeQuestions(app.job, app.resumeText);
    const call = await prisma.call.create({ data: { applicationId: id, questions } });
    await prisma.activityLog.create({ data: { action: `Screening call prepared for ${app.candidate.name}` } });
    return NextResponse.json(call, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}