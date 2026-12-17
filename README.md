# AI-Powered HR Recruitment Automation

A centralized recruitment platform: job posting, resume collection, AI scoring, shortlisting, screening calls and interview scheduling, with an HR dashboard fed directly from the database.

**Stack:** Next.js (route handlers as backend), PostgreSQL (Neon), Prisma, Google Gemini API, deployed on Vercel.

## Implemented
- Job creation and HR approval, public careers page, LinkedIn share link
- Resume upload (PDF) with text extraction; original PDF stored and viewable by HR
- Duplicate candidate check (email or phone) and contact cross-check (entered email/phone found in resume)
- AI scoring out of 100 with strengths, missing skills, recommendation, and extracted skills, experience and education
- HR shortlisting and rejection
- AI-generated screening questions, call transcript with AI summary and PASS/MAYBE/FAIL outcome
- Browser voice screening demo: questions are read aloud and answers are captured as text (Chrome or Edge on desktop). This is not a phone call.
- Interview scheduling
- HR dashboard, reports (hiring funnel, score distribution, per-job summary), CSV export, full activity log and call history
- HR login (HTTP basic auth, username `hr`)

## Not implemented
- Live telephony (Twilio + ElevenLabs) and call recordings: API keys and setup were not available
- n8n automation
- LinkedIn and job portal auto-posting (needs partner API access)
- Phone OTP verification

## Differences from the proposal
- Google Gemini is used instead of Grok, because no Grok key was available. All AI calls are in `src/lib/ai.ts`, so the
