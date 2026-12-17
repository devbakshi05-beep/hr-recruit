type JobInfo = { title: string; description: string; skills: string };

async function askAI(prompt: string): Promise<string> {
  const key = process.env.AI_API_KEY;
  const models = [process.env.AI_MODEL, process.env.AI_FALLBACK_MODEL].filter(Boolean) as string[];
  if (!key || models.length === 0) throw new Error("AI_API_KEY or AI_MODEL missing");

  let lastError = "";
  for (const model of models) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": key },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const parts: { text?: string }[] = data.candidates?.[0]?.content?.parts ?? [];
          return parts.map((p) => p.text ?? "").join("");
        }
        lastError = `AI error ${res.status}: ${await res.text()}`;
        if (![429, 500, 503].includes(res.status)) throw new Error(lastError);
      } catch (e) {
        const err = e as Error & { cause?: { code?: string; message?: string } };
        if (err.message.startsWith("AI error")) throw err;
        lastError = `Network error: ${err.cause?.code ?? ""} ${err.cause?.message ?? err.message}`;
      }
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
    }
  }
  throw new Error(lastError);
}

function parseJson(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("AI did not return JSON");
  return JSON.parse(text.slice(start, end + 1));
}

function toText(v: unknown): string {
  return Array.isArray(v) ? v.join("; ") : String(v ?? "");
}

export async function scoreResume(job: JobInfo, resumeText: string) {
  const prompt = `You are an HR screening assistant. Compare the resume with the job and extract key details.
Use ONLY facts present in the resume text. Do not invent anything. If something is not in the resume, write "Not mentioned".
Return ONLY a JSON object with these keys:
{"score": number from 0 to 100, "strengths": string, "missing": string, "recommendation": string,
 "skills": string (comma separated skills found in the resume),
 "experience": string (short summary of work experience, internships and projects),
 "education": string (degrees and institutions)}

JOB TITLE: ${job.title}
JOB DESCRIPTION: ${job.description}
REQUIRED SKILLS: ${job.skills}

RESUME:
${resumeText.slice(0, 12000)}`;
  const data = parseJson(await askAI(prompt));
  const score = Math.max(0, Math.min(100, Math.round(Number(data.score) || 0)));
  return {
    score,
    strengths: toText(data.strengths),
    missing: toText(data.missing),
    recommendation: toText(data.recommendation),
    skills: toText(data.skills),
    experience: toText(data.experience),
    education: toText(data.education),
  };
}

export async function makeQuestions(job: JobInfo, resumeText: string) {
  const prompt = `Write 5 short phone-screening questions for this candidate, based on the job and the resume.
Plain text, numbered 1 to 5, no extra commentary.

JOB TITLE: ${job.title}
REQUIRED SKILLS: ${job.skills}

RESUME:
${resumeText.slice(0, 8000)}`;
  return (await askAI(prompt)).trim();
}

export async function summarizeCall(job: JobInfo, questions: string, transcript: string) {
  const prompt = `Evaluate this phone screening for the job "${job.title}" (skills: ${job.skills}).
Use ONLY the transcript. Return ONLY JSON: {"summary": string, "outcome": "PASS" or "MAYBE" or "FAIL"}

QUESTIONS:
${questions}

TRANSCRIPT:
${transcript.slice(0, 10000)}`;
  const data = parseJson(await askAI(prompt));
  const outcome = ["PASS", "MAYBE", "FAIL"].includes(String(data.outcome)) ? String(data.outcome) : "MAYBE";
  return { summary: toText(data.summary), outcome };
}