import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { summarizeCall } from "@/lib/ai";

export const maxDuration = 60;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { transcript } = await req.json();
  if (!transcript || transcript.trim().length < 20) {
    return NextResponse.json({ error: "Transcript is too short" }, { status: 400 });
  }
  const call = await prisma.call.findUnique({
    where: { id },
    include: { application: { include: { job: true, candidate: true } } },
  });
  if (!call) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    const r = await summarizeCall(call.application.job, call.questions ?? "", transcript);
    await prisma.call.update({
      where: { id },
      data: { transcript, summary: r.summary, outcome: r.outcome, status: "COMPLETED" },
    });
    await prisma.activityLog.create({
      data: { action: `Call completed for ${call.application.candidate.name}: ${r.outcome}` },
    });
    return NextResponse.json(r);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}