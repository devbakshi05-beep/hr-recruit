"use client";
import { useState } from "react";

export default function ApplyForm({ jobId }: { jobId: string }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setBusy(true);
    setMsg("");
    const fd = new FormData(formEl);
    fd.set("jobId", jobId);
    fd.set("consent", fd.get("consent") ? "true" : "false");
    const res = await fetch("/api/apply", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Application submitted. Thank you!" : data.error ?? "Something went wrong");
    if (res.ok) formEl.reset();
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <input name="name" required placeholder="Full name" className="w-full rounded border p-2" />
      <input name="email" type="email" required placeholder="Email" className="w-full rounded border p-2" />
      <input name="phone" required placeholder="10-digit mobile number" className="w-full rounded border p-2" />
      <div>
        <label className="text-sm">Resume (PDF, max 4 MB)</label>
        <input name="resume" type="file" accept="application/pdf" required className="mt-1 block w-full" />
      </div>
      <label className="flex gap-2 text-sm">
        <input name="consent" type="checkbox" required />
        I agree that my resume may be processed by AI for screening and that I may be contacted by phone.
      </label>
      <button disabled={busy} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">
        {busy ? "Submitting..." : "Submit application"}
      </button>
      {msg && <p className="text-sm">{msg}</p>}
    </form>
  );
}