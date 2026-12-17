import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [openJobs, total, pending, scored, shortlisted, callsDone, callsPending, interviews, avg, logs] =
    await Promise.all([
      prisma.job.count({ where: { status: "OPEN" } }),
      prisma.application.count(),
      prisma.application.count({ where: { score: null } }),
      prisma.application.count({ where: { score: { not: null } } }),
      prisma.application.count({ where: { status: "SHORTLISTED" } }),
      prisma.call.count({ where: { status: "COMPLETED" } }),
      prisma.call.count({ where: { status: "PENDING" } }),
      prisma.application.count({ where: { interviewAt: { not: null } } }),
      prisma.application.aggregate({ _avg: { score: true } }),
      prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    ]);

  const cards: [string, number | string][] = [
    ["Active job openings", openJobs],
    ["Total applications", total],
    ["Resumes pending screening", pending],
    ["AI-scored candidates", scored],
    ["Shortlisted candidates", shortlisted],
    ["Calls completed", callsDone],
    ["Calls pending", callsPending],
    ["Interviews scheduled", interviews],
    ["Average AI score", avg._avg.score ? avg._avg.score.toFixed(1) : "-"],
  ];

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-2 text-2xl font-bold">HR Dashboard</h1>
      <div className="mb-6 flex gap-4 text-sm underline">
        <Link href="/hr/jobs">Jobs</Link>
        <Link href="/hr/applications">Applications</Link>
        <Link href="/hr/reports">Reports</Link>
        <Link href="/hr/activity">Activity and calls</Link>
        <Link href="/">Public careers page</Link>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded border p-4">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <h2 className="mb-2 mt-8 font-semibold">Recent activity</h2>
      <ul className="space-y-1 text-sm">
        {logs.map((l) => (
          <li key={l.id}>{new Date(l.createdAt).toLocaleString()} — {l.action}</li>
        ))}
      </ul>
    </main>
  );
}