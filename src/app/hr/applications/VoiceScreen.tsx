"use client";
import { useRef, useState } from "react";

type SRResultEvent = { results: { length: number; [i: number]: { [j: number]: { transcript: string } } } };
type SR = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SRResultEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
};
type SRCtor = new () => SR;

function getCtor(): SRCtor | undefined {
  const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

function speak(text: string): Promise<void> {
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-IN";
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

function listen(Ctor: SRCtor): Promise<string> {
  return new Promise((resolve) => {
    const rec = new Ctor();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.continuous = false;
    let text = "";
    rec.onresult = (e) => {
      text = Array.from({ length: e.results.length }, (_, i) => e.results[i][0].transcript).join(" ");
    };
    rec.onerror = () => resolve(text);
    rec.onend = () => resolve(text);
    rec.start();
  });
}

export default function VoiceScreen({
  questions,
  onDone,
}: {
  questions: string;
  onDone: (transcript: string) => void;
}) {
  const [status, setStatus] = useState("");
  const [running, setRunning] = useState(false);
  const stopRef = useRef(false);

  async function start() {
    const Ctor = getCtor();
    if (!Ctor || !("speechSynthesis" in window)) {
      setStatus("Voice screening needs Google Chrome or Edge on a desktop.");
      return;
    }
    const qs = questions
      .split("\n")
      .filter((l) => /^\s*\d+[.)]/.test(l))
      .map((l) => l.replace(/^\s*\d+[.)]\s*/, "").trim());
    if (qs.length === 0) {
      setStatus("No questions found.");
      return;
    }
    stopRef.current = false;
    setRunning(true);
    let transcript = "";
    for (let i = 0; i < qs.length; i++) {
      if (stopRef.current) break;
      setStatus(`Question ${i + 1} of ${qs.length}: asking...`);
      await speak(qs[i]);
      if (stopRef.current) break;
      setStatus(`Question ${i + 1} of ${qs.length}: listening, answer now`);
      const answer = await listen(Ctor);
      transcript += `Q${i + 1}: ${qs[i]}\nA${i + 1}: ${answer || "(no answer captured)"}\n\n`;
    }
    window.speechSynthesis.cancel();
    setRunning(false);
    setStatus(stopRef.current ? "Stopped." : "Done. Review the transcript below, then save.");
    if (transcript) onDone(transcript.trim());
  }

  function stop() {
    stopRef.current = true;
    window.speechSynthesis.cancel();
  }

  return (
    <div className="mt-2">
      <button onClick={start} disabled={running} className="rounded border px-3 py-1 disabled:opacity-50">
        Start voice screening (browser demo)
      </button>
      {running && (
        <button onClick={stop} className="ml-2 rounded border px-3 py-1">Stop</button>
      )}
      {status && <p className="mt-1 text-xs text-gray-500">{status}</p>}
    </div>
  );
}