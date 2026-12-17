"use client";
import { useEffect, useState } from "react";
import VoiceScreen from "./VoiceScreen";

type Call = {
  id: string;
  status: string;
  outcome: string | null;
  questions: string | null;
  transcript: string | null;
  summary: string | null;
};
type App = {
  id: string;
  status: string;
  score: number | null;
  strengths: string | null;
  missing: string | null;
  recommendation: string | null;
  skills: string | null;
  experience: string | null;
  education: string | null;
  contactCheck: string | null;
  interviewAt: string | null;
  candidate: { name: string; email: string; phone: string; callConsent: boolean };
  job: { title: string };
  calls: Call[];
};

export default function Applications() {
  const [apps, setApps] = useState<App[]>([]);
  const [msg, setMsg] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [transcripts, setTranscripts] = useState<Record<string, string>>({});
  const [dates, setDates] = useState<Record<string, string>>({});

  async function load() {
    const res = await fetch("/api/hr/applications");
    setApps(await res.json());
  }
  useEffect(() => {
    fetch("/api/hr/applications").then((r) => r.json()).then(setApps);
  }, []);

  async function act(url: string, method: string, body?: unknown) {
    setMsg("Working...");
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Done" : `Error: ${data.error ?? res.status}`);
    await load();
  }

  async function scoreAll() {
    for (const a of apps.filter((x) => x.score === null)) {
      await act(`/api/hr/applications/${a.id}/score`, "POST");
    }
  }

  const shown = filter === "ALL" ? apps : apps.filter((a) => a.status === filter);

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-1 text-2xl font-bold">Applications</h1>
      <p className="mb-4 text-sm text-gray-500">
        Live telephony (Twilio + ElevenLabs) is not connected yet. The call module prepares AI screening
        questions, can run a browser voice screening demo, saves the transcript and generates an AI summary
        and outcome.
      </p>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded border p-1 text-sm text-black">
          <option value="ALL">All statuses</option>
          <option value="APPLIED">Applied</option>
          <option value="SCORED">Scored</option>
          <option value="SHORTLISTED">Shortlisted</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <button onClick={scoreAll} className="rounded border px-3 py-1 text-sm">
          Score all pending (1 AI request each)
        </button>
        {msg && <span className="text-sm">{msg}</span>}
      </div>

      {shown.map((a) => (
        <div key={a.id} className="mb-4 rounded border p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">{a.candidate.name} — {a.job.title}</h2>
              <p className="text-sm text-gray-500">
                {a.candidate.email} | {a.candidate.phone} | Call consent: {a.candidate.callConsent ? "Yes" : "No"}
              </p>
              <p className="text-xs text-gray-500">
                Contact cross-check: {a.contactCheck ?? "n/a"} (not OTP verification)
              </p>
              <a href={`/api/hr/applications/${a.id}/resume`} target="_blank" className="text-sm underline">
                View resume PDF
              </a>
            </div>
            <span className="rounded border px-2 py-1 text-xs">{a.status}</span>
          </div>

          {a.score === null ? (
            <button onClick={() => act(`/api/hr/applications/${a.id}/score`, "POST")}
              className="mt-3 rounded bg-blue-600 px-3 py-1 text-sm text-white">Run AI score</button>
          ) : (
            <div className="mt-3 text-sm">
              <p className="text-lg font-bold">Score: {a.score}/100</p>
              <p><b>Skills:</b> {a.skills}</p>
              <p><b>Experience:</b> {a.experience}</p>
              <p><b>Education:</b> {a.education}</p>
              <p><b>Strengths:</b> {a.strengths}</p>
              <p><b>Missing:</b> {a.missing}</p>
              <p><b>Recommendation:</b> {a.recommendation}</p>
            </div>
          )}

          <div className="mt-3 flex gap-2">
            <button onClick={() => act(`/api/hr/applications/${a.id}`, "PATCH", { status: "SHORTLISTED" })}
              className="rounded border px-3 py-1 text-sm">Shortlist</button>
            <button onClick={() => act(`/api/hr/applications/${a.id}`, "PATCH", { status: "REJECTED" })}
              className="rounded border px-3 py-1 text-sm">Reject</button>
          </div>

          {a.status === "SHORTLISTED" && (
            <div className="mt-4 border-t pt-3 text-sm">
              <button onClick={() => act(`/api/hr/applications/${a.id}/call`, "POST")}
                className="rounded border px-3 py-1">Prepare screening call</button>

              {a.calls.map((c) => (
                <div key={c.id} className="mt-3 rounded bg-gray-50 p-3 text-black">
                  <p className="font-semibold">
                    Call: {c.status}
                    {c.outcome && <span className="ml-2 rounded border px-2 text-xs">{c.outcome}</span>}
                  </p>
                  <pre className="whitespace-pre-wrap">{c.questions}</pre>
                  {c.status === "PENDING" ? (
                    <>
                      <VoiceScreen
                        questions={c.questions ?? ""}
                        onDone={(t) => setTranscripts((prev) => ({ ...prev, [c.id]: t }))}
                      />
                      <textarea rows={6} placeholder="Paste or review the call transcript here"
                        className="mt-2 w-full rounded border p-2"
                        value={transcripts[c.id] ?? ""}
                        onChange={(e) => setTranscripts({ ...transcripts, [c.id]: e.target.value })} />
                      <button onClick={() => act(`/api/hr/calls/${c.id}`, "PATCH", { transcript: transcripts[c.id] })}
                        className="mt-1 rounded bg-blue-600 px-3 py-1 text-white">Save and summarize</button>
                    </>
                  ) : (
                    <p className="mt-2"><b>Summary:</b> {c.summary}</p>
                  )}
                </div>
              ))}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input type="datetime-local" className="rounded border p-1"
                  value={dates[a.id] ?? ""}
                  onChange={(e) => setDates({ ...dates, [a.id]: e.target.value })} />
                <button
                  onClick={() => dates[a.id] && act(`/api/hr/applications/${a.id}`, "PATCH", { interviewAt: new Date(dates[a.id]).toISOString() })}
                  className="rounded border px-3 py-1">Schedule interview</button>
                {a.interviewAt && <span>Scheduled: {new Date(a.interviewAt).toLocaleString()}</span>}
              </div>
            </div>
          )}
        </div>
      ))}
    </main>
  );
}