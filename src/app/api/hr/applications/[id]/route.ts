import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID = ["APPLIED", "SCORED", "SHORTLISTED", "REJECTED"];

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const data: { status?: string; interviewAt?: Date | null } = {};

  if (body.status) {
    if (!VALID.includes(body.status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    data.status = body.status;
  }
  if ("interviewAt" in body) data.interviewAt = body.interviewAt ? new Date(body.interviewAt) : null;

  const app = await prisma.application.update({ where: { id }, data, include: { candidate: true } });
  await prisma.activityLog.create({
    data: {
      action: body.status
        ? `${app.candidate.name} marked ${body.status}`
        : `Interview scheduled for ${app.candidate.name}`,
    },
  });
  return NextResponse.json({ ok: true });
}