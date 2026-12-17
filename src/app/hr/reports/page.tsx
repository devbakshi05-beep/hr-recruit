import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Reports() {
  const [jobs, apps] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.application.findMany({
      select: { jobId: true, score: true, status: true, interviewAt: true, calls: { select: { status: true } } },
    }),
  ]);

  const rows = jobs.map((j) => {
    const mine = apps.filter((a) => a.jobId === j.id);
    const scored = mine.filter((a) => a.score !== null);
    const avg = scored.length
      ? (scored.reduce((sum, a) => sum + (a.score ?? 0), 0) / scored.length).toFixed(1)
      : "-";
    return {
      id: j.id,
      title: j.title,
      status: j.status,
      total: mine.length,
      scored: scored.length,
      avg,
      shortlisted: mine.filter((a) => a.status === "SHORTLISTED").length,
      rejected: mine.filter((a) => a.status === "REJECTED").length,
      interviews: mine.filter((a) => a.interviewAt).length,
    };
  });

  const buckets: [string, number, number][] = [
    ["0-39", 0, 39],
    ["40-59", 40, 59],
    ["60-79", 60, 79],
    ["80-100", 80, 100],
  ];
  const dist = buckets.map(([label, lo, hi]) => ({
    label,
    count: apps.filter((a) => a.score !== null && a.score >= lo && a.score <= hi).length,
  }));
  const maxDist = Math.max(1, ...dist.map((d) => d.count));

  const funnel: [string, number][] = [
    ["Applied", apps.length],
    ["AI-scored", apps.filter((a) => a.score !== null).length],
    ["Shortlisted", apps.filter((a) => a.status === "SHORTLISTED").length],
    ["Call completed", apps.filter((a) => a.calls.some((c) => c.status === "COMPLETED")).length],
    ["Interview scheduled", apps.filter((a) => a.interviewAt).length],
  ];

  return (
    <main className="mx-auto max-w-4xl p-6">
      <Link href="/hr" className="text-sm underline">← Dashboard</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold">Recruitment Reports</h1>
      <a href="/api/hr/export" className="mb-6 inline-block rounded border px-3 py-1 text-sm">
       Download applications (CSV)
      </a>    

      <h2 className="mb-2 font-semibold">Hiring funnel</h2>
      <div className="mb-8 space-y-2">
        {funnel.map(([label, n]) => (
          <div key={label}>
            <div className="mb-1 flex justify-between text-sm"><span>{label}</span><span>{n}</span></div>
            <div className="h-3 rounded bg-gray-200">
              <div className="h-3 rounded bg-blue-600" style={{ width: `${(n / Math.max(1, apps.length)) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <h2 className="mb-2 font-semibold">AI score distribution</h2>
      <div className="mb-8 space-y-2">
        {dist.map((d) => (
          <div key={d.label}>
            <div className="mb-1 flex justify-between text-sm"><span>{d.label}</span><span>{d.count}</span></div>
            <div className="h-3 rounded bg-gray-200">
              <div className="h-3 rounded bg-green-600" style={{ width: `${(d.count / maxDist) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <h2 className="mb-2 font-semibold">Per-job summary</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b">
              <th className="p-2">Job</th><th className="p-2">Status</th><th className="p-2">Applications</th>
              <th className="p-2">Scored</th><th className="p-2">Avg score</th><th className="p-2">Shortlisted</th>
              <th className="p-2">Rejected</th><th className="p-2">Interviews</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b">
                <td className="p-2">{r.title}</td><td className="p-2">{r.status}</td><td className="p-2">{r.total}</td>
                <td className="p-2">{r.scored}</td><td className="p-2">{r.avg}</td><td className="p-2">{r.shortlisted}</td>
                <td className="p-2">{r.rejected}</td><td className="p-2">{r.interviews}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}