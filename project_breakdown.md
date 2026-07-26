# AI-Interviewer Project Breakdown

### 1. Project Overview & Core Purpose
**AI-Interviewer** is a Next.js (App Router) application built to conduct simulated, voice-based technical and soft-skill job interviews. It uses **Vapi AI** for realistic voice conversations, capturing the user's audio and video (using `react-webcam`) and presenting automated, structured grading, evaluation, and feedback upon completion.

---

### 2. Technology Stack
* **Framework:** Next.js 16.2 (Turbopack, App Router) with TypeScript
* **Styling:** Tailwind CSS v4 + `@tailwindcss/postcss` for glassmorphic, premium dark-mode visuals
* **Animations:** Framer Motion (page transitions, animations, lists)
* **Voice Agent Integration:** `@vapi-ai/web` (for real-time streaming voice agent)
* **Authentication:** Next-Auth v5 (Google Authentication support + Mock Login fallback)
* **Icons:** Lucide React
* **Media Handling:** `react-webcam` (for canvas/webcam preview)

---

### 3. File Directory & Routing Structure

Below is a breakdown of the key directories in the workspace:

```text
ai-interviewer/
├── public/                 # Static assets
│   ├── images/             # User avatars, fallback backgrounds, and global loop videos
│   └── favicon.ico
├── src/
│   ├── app/                # Next.js App Router Pages & API Routes
│   │   ├── api/            # API Route handlers
│   │   │   ├── auth/       # Next-Auth handlers
│   │   │   └── evaluate/   # Fetches Vapi session transcript and grading
│   │   ├── auth/           # Login & setup screen (NextAuth / Mock Login credentials)
│   │   ├── dashboard/      # Select list of 9 different career interview tracks
│   │   ├── interview/      # Three-step interview flow
│   │   │   └── [trackId]/
│   │   │       ├── feedback/  # Displays grades, metrics, and structured Vapi reports
│   │   │       ├── ready/     # Permission checking (Camera & Audio inputs validation)
│   │   │       └── workflow/  # Live AI call console with animated waveforms
│   │   ├── globals.css     # Global styles & Tailwind v4 theme definitions
│   │   ├── layout.tsx      # Main layout (provides global looping background video + auth sessions)
│   │   └── page.tsx        # Entry redirect to /auth
│   ├── components/
│   │   └── ui/             # Core UI components
│   │       ├── Button.tsx             # Custom interactive premium buttons
│   │       ├── GlassCard.tsx          # Frosted glass background card wrapper
│   │       ├── RadialChart.tsx        # SVG Radial metrics chart for feedback grades
│   │       ├── WaveformVisualizer.tsx # Canvas/SVG animation displaying voice peaks
│   │       └── WebcamPreview.tsx      # Handles video capture streams for the interview
│   ├── lib/
│   │   └── utils.ts        # Helper to join CSS classes dynamically (clsx + tailwind-merge)
│   ├── auth.ts             # Configures Google authentication provider
│   └── middleware.ts       # Route guard preventing unauthenticated access to the dashboard/interviews
├── package.json            # Scripts and dependencies
└── next.config.ts          # Next.js configuration
```

---

### 4. Page-by-Page Feature Breakdown

| Page | Path | Description & Features |
| :--- | :--- | :--- |
| **Auth Screen** | `/auth` | Supports **Google Auth** or a **Mock Login credentials setup**. Allows choosing an avatar and setting a custom developer username stored in local cookies. |
| **Dashboard** | `/dashboard` | Lists 9 distinct interview tracks (Web Dev, Data Analysis, Machine Learning, UI/UX design, DevOps, Cloud, Cybersec, HR, Softskills) with different difficulty tiers and duration settings. |
| **Ready Check** | `/interview/[track]/ready` | Acts as a hardware configuration checklist. Prompts for microphone and camera permissions, ensuring all equipment is operational before launching the AI session. |
| **Interview Workflow** | `/interview/[track]/workflow` | A high-fidelity console UI containing: <br>1. An active Vapi AI voice agent loop.<br>2. Responsive SVG waveform visualizations indicating when the assistant or user is speaking.<br>3. A webcam feed of the user to simulate real-world conditions. |
| **Feedback Dashboard** | `/interview/[track]/feedback` | Calculates and fetches grading analyses from `/api/evaluate`. Displays detailed score charts, bulleted lists of strengths and weaknesses, and personalized transcripts. |
