"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Job = { id: string; title: string; skills: string; status: string; _count: { applications: number } };

export default function HrJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [form, setForm] = useState({ title: "", description: "", skills: "" });

  async function load() {
    const res = await fetch("/api/hr/jobs");
    setJobs(await res.json());
  }
  useEffect(() => {
    fetch("/api/hr/jobs").then((r) => r.json()).then(setJobs);
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/hr/jobs", { method: "POST", body: JSON.stringify(form) });
    setForm({ title: "", description: "", skills: "" });
    load();
  }

  async function approve(id: string) {
    await fetch(`/api/hr/jobs/${id}`, { method: "PATCH" });
    load();
  }

  function shareLinkedIn(id: string) {
    const url = `${window.location.origin}/jobs/${id}`;
    window.open(
      "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(url),
      "_blank"
    );
  }

  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/hr" className="text-sm underline">← Dashboard</Link>
      <h1 className="mb-4 mt-2 text-2xl font-bold">Job Openings</h1>
      <form onSubmit={create} className="mb-8 space-y-3">
        <input className="w-full rounded border p-2" placeholder="Job title" value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea className="w-full rounded border p-2" rows={4} placeholder="Job description" value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input className="w-full rounded border p-2" placeholder="Required skills (comma separated)" value={form.skills}
          onChange={(e) => setForm({ ...form, skills: e.target.value })} />
        <button className="rounded bg-black px-4 py-2 text-white">Create job</button>
      </form>
      {jobs.map((j) => (
        <div key={j.id} className="mb-3 rounded border p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{j.title}</h2>
            <span className="text-sm">{j.status}</span>
          </div>
          <p className="text-sm text-gray-500">{j.skills} | Applications: {j._count.applications}</p>
          <div className="mt-2 flex gap-2">
            {j.status === "DRAFT" && (
              <button onClick={() => approve(j.id)} className="rounded border px-3 py-1 text-sm">
                Approve and publish
              </button>
            )}
            {j.status === "OPEN" && (
              <>
                <Link href={`/jobs/${j.id}`} target="_blank" className="rounded border px-3 py-1 text-sm">
                  Public page
                </Link>
                <button onClick={() => shareLinkedIn(j.id)} className="rounded border px-3 py-1 text-sm">
                  Share on LinkedIn
                </button>
              </>
            )}
          </div>
        </div>
      ))}
    </main>
  );
}