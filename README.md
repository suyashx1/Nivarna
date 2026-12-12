<div align="center">

# ✨ Nivarna

### AI Campus Lost & Found · Campus Operations & Maintenance · Confidential Grievances

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=060913)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-12_Passing-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Figma](https://img.shields.io/badge/Figma-Design_System-F24E1E?style=for-the-badge&logo=figma&logoColor=white)](https://www.figma.com/design/7uuNiVHNVsJMwM9fcJ702d)

**Lost something on campus, need a facility fixed, or need a confidential grievance channel?**

Nivarna combines its **AI-First Lost & Found Finder** with the full **JanaSetu Campus Edition** dual-track governance platform: **Track 1 (Operations, Maintenance & Two-Register Project Approvals)** and **Track 2 (Strictly Isolated Confidential Student Grievances)**.

> **Core Governance Principle:** `AI proposes → Rules control → Humans approve → Evidence validates → Reporter confirms → Audit records.`

</div>

---

## 🚀 Platform Pillars

### 1. 🔍 Nivarna AI Lost & Found (Home Screen)
- **AI-First Prompt Bar (`AiChatHero`):** Opens directly to a ChatGPT/Gemini-style chatbot (`"I found a blue bottle near the Main Library"`), extracts structured keywords, and returns matched campus item cards with photos, locations, and handover instructions.
- **Matched Cases (`MatchedCasesView`):** Side-by-side **Lost ↔ Found** pairing cards with AI confidence gauges.
- **Browse Items & Campus Zones (`BrowseItemsView`, `CampusZonesView`):** Searchable directory and building drop-off desks.

### 2. 🛠️ Track 1: Campus Operations, Maintenance & Project Management
- **Step 1A — Preventive Maintenance:** 15-day / monthly inspection calendar by department with `Immediate (Abhi ke Abhi)` vs `Scheduled (2–3 Days / Weekend Routine)` urgency tags and **College-Wide Bulk Aggregation**.
- **Step 1B — Reactive Fault Reporting (Zero QR):** Cascading `Block → Floor → Room → Asset` directory, pre-submission duplicate prevention (`"I'm Affected Too (+1)"`), English/Hinglish description, and **Assistive AI Triage**.
- **Step 2 — Dept Inspection & Execution Fork:** **Asset Repair History (4+ repairs → Replacement Alert)** + Stores stock check + **Path A (Routine Fast Track)** vs **Path B (Two-Register Project)**.
- **Steps 3 & 4 — Digital Two-Register Planning & 5-Stage Approval Chain:** Linked **Register 1 (Work Plan)** + **Register 2 (Stores vs Purchase Cost Split)** routing through `Dept Head → Budget → Investigation → Principal → Director General (DG)` (issuing Approval IDs like `#660`) with **Approval Bottleneck Intelligence**.
- **Steps 5 & 6 — Live-Camera Verification & Lifecycle:** Live-camera `"After"` photo capture (**gallery uploads disabled**), AI before-vs-after check, 1-tap human confirmation or controlled reopen, and permanent asset repair/spend ledger updates.

### 3. 🔒 Track 2: Confidential Student Grievance Management (Strictly Isolated)
- **Strict Isolation:** Stored in a separate local vault (`nivarna_grievances_isolated_v1`) with zero visibility for Track 1 maintenance/stores roles.
- **Dual Reporting Modes:** **Confidential (Protected Identity)** and **True Anonymous** (no login, EXIF/metadata stripped, **16-character receipt code** + encrypted two-way messaging).
- **COI-Aware Routing & Statutory Clocks:** Automatically excludes named faculty/wardens/admins from the routing chain and tracks **UGC 2023 SGRC**, **POSH 2015 ICC**, and **Anti-Ragging** clocks alongside an immutable access audit log.

---

## 🎨 Figma Design System & Code Connect
- **Figma File:** [Nivarna UI Design System](https://www.figma.com/design/7uuNiVHNVsJMwM9fcJ702d) (`Primitives`, `Semantic`, and `Spacing & Radius` variable collections + `Button`, `Badge`, `Card` components).
- **React UI Primitives:** `src/components/ui/` (`Button.jsx`, `Badge.jsx`, `Card.jsx`) paired with parserless Code Connect templates (`*.figma.ts`) and `figma.config.json`. *(Publishing Code Connect templates requires a Figma Organization or Enterprise plan with a published team library.)*

---

## ⚡ Quick Start & Firebase Setup

```bash
git clone https://github.com/suyashx1/Nivarna.git
cd Nivarna
npm install
cp .env.example .env.local
npm run dev
```

### Connecting Auth0 & Live Firebase

1. **Auth0 (Sign-In & Sign-Up):**
   - Set up an Auth0 SPA application (`auth0 login` then `auth0 qs setup --app --type spa --framework react --build-tool vite --port 5173`, or create an SPA in Auth0 Dashboard).
   - Add `http://localhost:5173` and `https://nivarna.vercel.app` to **Allowed Callback URLs**, **Allowed Logout URLs**, and **Allowed Web Origins**.
   - Enable Google / Database / Passwordless (Email/Phone) connections in **Auth0 Dashboard → Authentication**.
   - Set `VITE_AUTH0_DOMAIN` and `VITE_AUTH0_CLIENT_ID` in `.env` (and **Vercel → Project Settings → Environment Variables**).

2. **Firebase (Firestore & Storage):**
   - Log in to Firebase CLI (`npx -y firebase-tools@latest login`) and select/create your project (`npx -y firebase-tools@latest use <PROJECT_ID>`).
   - Deploy rules (`npx -y firebase-tools@latest deploy --only firestore,storage`).
   - Add `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID` to `.env` and Vercel.

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production bundle into `dist/` |
| `npm test` | Run all 15 Vitest unit tests (`geminiMatcher` + `campusWorkflows`) |
