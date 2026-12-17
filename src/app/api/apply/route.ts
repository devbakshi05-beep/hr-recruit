import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
import { prisma } from "@/lib/prisma";

function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export async function POST(req: Request) {
  const form = await req.formData();
  const jobId = String(form.get("jobId") ?? "");
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const phone = String(form.get("phone") ?? "").replace(/\D/g, "").slice(-10);
  const consent = form.get("consent") === "true";
  const file = form.get("resume");

  if (!name || !email.includes("@")) return fail("Valid name and email are required");
  if (phone.length !== 10) return fail("Enter a valid 10-digit phone number");
  if (!consent) return fail("Consent is required to apply");
  if (!(file instanceof File)) return fail("Resume PDF is required");
  if (file.size > 4 * 1024 * 1024) return fail("Resume must be under 4 MB");

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job || job.status !== "OPEN") return fail("This job is not open", 404);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const isPdf = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  if (!isPdf) return fail("Only PDF files are accepted");
  const resumeFile = Buffer.from(bytes).toString("base64");

  let text = "";
  try {
    const pdf = await getDocumentProxy(new Uint8Array(bytes));
    const result = await extractText(pdf, { mergePages: true });
    text = result.text.trim();
  } catch {
    return fail("Could not read this PDF");
  }
  if (text.length < 50) return fail("No readable text found. Upload a text-based PDF, not a scan.");

  const emailFound = text.toLowerCase().includes(email);
  const phoneFound = text.replace(/\D/g, "").includes(phone);
  const contactCheck = `Email ${emailFound ? "found" : "NOT found"} in resume; phone ${phoneFound ? "found" : "NOT found"} in resume`;

  let candidate = await prisma.candidate.findFirst({ where: { OR: [{ email }, { phone }] } });
  if (!candidate) {
    candidate = await prisma.candidate.create({ data: { name, email, phone, callConsent: consent } });
  }

  const existing = await prisma.application.findUnique({
    where: { jobId_candidateId: { jobId, candidateId: candidate.id } },
  });
  if (existing) return fail("You have already applied for this job", 409);

  await prisma.application.create({
    data: {
      jobId,
      candidateId: candidate.id,
      resumeText: text,
      resumeFileName: file.name,
      resumeFile,
      contactCheck,
    },
  });
  await prisma.activityLog.create({ data: { action: `New application: ${name} for ${job.title}` } });
  return NextResponse.json({ ok: true }, { status: 201 });
}