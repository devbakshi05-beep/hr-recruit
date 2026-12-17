import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const app = await prisma.application.findUnique({
    where: { id },
    select: { resumeFile: true, resumeFileName: true },
  });
  if (!app?.resumeFile) return new NextResponse("No resume file stored for this application", { status: 404 });
  const bytes = Buffer.from(app.resumeFile, "base64");
  const fileName = (app.resumeFileName ?? "resume.pdf").replace(/"/g, "");
  return new NextResponse(bytes as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${fileName}"`,
    },
  });
}