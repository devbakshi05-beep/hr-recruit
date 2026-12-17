import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function cell(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET() {
  const apps = await prisma.application.findMany({
    orderBy: { createdAt: "desc" },
    omit: { resumeText: true, resumeFile: true },
    include: { candidate: true, job: true },
  });
  const header = ["Candidate", "Email", "Phone", "Job", "Status", "AI score", "Skills", "Interview", "Applied at"];
  const rows = apps.map((a) => [
    a.candidate.name,
    a.candidate.email,
    a.candidate.phone,
    a.job.title,
    a.status,
    a.score,
    a.skills,
    a.interviewAt ? a.interviewAt.toISOString() : "",
    a.createdAt.toISOString(),
  ]);
  const csv = [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="applications.csv"',
    },
  });
}