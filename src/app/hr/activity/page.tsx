import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Activity() {
  const [logs, calls] = await Promise.all([
    prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
    prisma.call.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        application: {
          select: { candidate: { select: { name: true, phone: true } }, job: { select: { title: true } } },
        },
      },
    }),
  ]);

  return (
    <main className="mx-auto max-w-4xl p-6">
      <Link href="/hr" className="text-sm underline">← Dashboard</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold">Activity and Call History</h1>

      <h2 className="mb-2 font-semibold">Call history</h2>
      {calls.length === 0 && <p className="mb-6 text-sm">No calls yet.</p>}
      <div className="mb-8 space-y-2">
        {calls.map((c) => (
          <div key={c.id} className="rounded border p-3 text-sm">
            <p>
              <b>{c.application.candidate.name}</b> ({c.application.candidate.phone}) — {c.application.job.title}
            </p>
            <p className="text-gray-500">
              {new Date(c.createdAt).toLocaleString()} | {c.status}{c.outcome ? ` | ${c.outcome}` : ""}
            </p>
            {c.summary && <p className="mt-1">{c.summary}</p>}
          </div>
        ))}
      </div>

      <h2 className="mb-2 font-semibold">Activity log</h2>
      <ul className="space-y-1 text-sm">
        {logs.map((l) => (
          <li key={l.id}>{new Date(l.createdAt).toLocaleString()} — {l.action}</li>
        ))}
      </ul>
    </main>
  );
}