# SkillAtlas

> **Map every skill. Close every gap.**

SkillAtlas is an AI Employee Skill Mapping Agent built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Recharts**, **React Flow**, and **Zod**.

HR managers and team leads can upload employee data (resume **PDF**, **CSV**, or pasted text). A live 5-step dual-provider AI agent extracts skills with evidence quotes, normalizes them into a 7-category taxonomy, scores fit against customizable role profiles, analyzes gaps, and creates personalized week-by-week learning paths — persisted locally in `data/db.json`.

---

## Features

- **5-Step Live Streaming Agent (SSE)** with an interactive **Agent Trace** panel:
  1. **Skill Extractor** (`Gemini`) — extracts skills with verbatim evidence quotes.
  2. **Skill Normalizer** (`Gemini`) — deduplicates into 7 categories (`Programming`, `Cloud`, `Data`, `AI/ML`, `Tools`, `Soft Skills`, `Domain`) and assigns proficiency `1–5`.
  3. **Role Matcher** (`Groq`) — scores fit `0–100` against all role profiles.
  4. **Gap Analyzer** (`Groq`) — identifies missing and weak skills ranked by priority (`Critical`, `High`, `Medium`, `Low`).
  5. **Learning Path Planner** (`Gemini`) — builds a week-by-week upskilling roadmap with topics, practice projects, and milestones.
- **Strict JSON + Automatic Fallback**: Every AI call validates output with **Zod**, retries once on failure, and falls back to the other provider automatically.
- **6 Complete Pages**:
  - `/` — Animated landing page with canvas skill-graph background, word-by-word headline reveal, typewriter tagline, 5-step overview, feature illustrations, product preview, and scroll count-up stats.
  - `/dashboard` — KPI cards, top skills chart, skills-by-category donut chart, biggest team gaps, readiness bars, and interactive **employees × skills heatmap**.
  - `/employees` — Searchable/filterable roster + PDF/CSV/paste upload panel with live streaming **Agent Trace**.
  - `/employees/[id]` — Skill radar chart, role-fit scores, interactive **React Flow** skill graph (`Employee → Skills → Roles`), evidence-backed proficiency bars, ranked gap list, and learning path timeline.
  - `/roles` — Create, edit, and delete role requirement profiles (seeded with 8 roles).
  - `/chat` — **Ask SkillAtlas** conversational intelligence grounded in stored employee profiles.
- **Preloaded Seed Data**: 12 realistic fictional employees and 8 roles ready on first run.

---

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript + Tailwind CSS
- **UI & Charts:** Framer Motion, Recharts, React Flow (`@xyflow/react`), Lucide React
- **AI SDKs:** `@google/genai` (Gemini) + xAI Grok OpenAI-compatible API (`https://api.x.ai/v1`)
- **Validation & Parsing:** Zod, `pdf-parse`, `papaparse`
- **Persistence:** Local JSON store (`data/db.json`) — no external database needed

---

## Setup & Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure API keys:**
   Copy `.env.example` to `.env.local` and add your keys:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   GEMINI_API_KEY=your_actual_gemini_key
   GROQ_API_KEY=your_actual_groq_key
   ```
   Keys are read **strictly on the server** inside API routes and are never exposed to the browser.

3. **Change AI model names (optional):**
   Both model names live in a single config file: [`src/lib/ai/config.ts`](src/lib/ai/config.ts).
   - Default Gemini model: `gemini-2.5-flash` (override with `GEMINI_MODEL` in `.env.local`)
   - Default Groq model: `openai/gpt-oss-120b` (override with `GROQ_MODEL` in `.env.local`)

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Production build:**
   ```bash
   npm run build
   npm start
   ```

---

## Notes on Live AI vs. Seed Data

- The **12 seeded employees** and **8 role profiles** are created automatically in `data/db.json` on first load so the dashboard, heatmap, employee profiles, and roles editor work immediately.
- **Uploading & analyzing a resume** (`/employees`) and **Ask SkillAtlas** (`/chat`) make real server-side calls to Gemini and Groq. If neither key is configured in `.env.local`, the UI displays a clear, friendly configuration error instead of returning fake mock responses.
