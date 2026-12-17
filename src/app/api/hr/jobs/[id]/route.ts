import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const job = await prisma.job.update({ where: { id }, data: { status: "OPEN" } });
  await prisma.activityLog.create({ data: { action: `Job approved and published: ${job.title}` } });
  return NextResponse.json(job);
}