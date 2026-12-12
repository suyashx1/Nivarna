<div align="center">

# ✨ Nivarna

### AI-First Campus Helpdesk · Facilities Operations · Confidential Grievances · Lost & Found

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=060913)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=060913)](https://firebase.google.com/)
[![Vitest](https://img.shields.io/badge/Vitest-20_Passing-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

**Lost something on campus, need a facility repaired, or need a confidential grievance channel?**

Nivarna brings together an **AI Helpdesk Assistant** (powered by Gemini + Firestore), **Track 1 Campus Maintenance & Two-Register Approvals**, **Track 2 Confidential Student Grievances**, and **Lost & Found matching** inside a unified, role-scoped web application.

> **Core Governance Principle:** `AI proposes → Rules control → Humans approve → Evidence validates → Reporter confirms → Audit records.`

</div>

---

## 🚀 Key Features

### 1. 🤖 AI Helpdesk & Lost-and-Found Matcher (`AiChatHero` + `/api/gemini`)
- **Conversational Intake:** Ask in plain language (e.g. *"I found a blue bottle near the Main Library"* or *"Projector not working in Block A"*).
- **Gemini Serverless Proxy:** Routes requests through [`api/gemini.js`](api/gemini.js) so API credentials stay strictly server-side, returning structured matches against live campus Lost & Found items and open facility tickets (with resilient local keyword matching fallback).
- **Lost & Found Views:** Browse open items ([`BrowseItemsView`](src/components/BrowseItemsView.jsx)), verify AI-paired **Lost ↔ Found** matches ([`MatchedCasesView`](src/components/MatchedCasesView.jsx)), and inspect building drop-off zones ([`CampusZonesView`](src/components/CampusZonesView.jsx)).

### 2. 🔐 Verified Firebase Auth & Per-User Data Restraint (`AuthPage` + `firestore.rules`)
- **Google & Email/Password Authentication:** Supports verified Google Sign-In (`GoogleAuthProvider`) and Email/Password registration with required email verification before accessing campus records.
- **Pre-Signup Existing Account Detection:** Checks a SHA-256 hashed `emailRegistry` collection in Firestore (zero plaintext PII exposed) alongside Firebase Auth, prompting existing users to sign in instead of creating duplicate accounts.
- **User & Role Isolation:** Local caches and Firestore listeners are isolated per authenticated UID and verified database role (`student_faculty`, `technician`, `dept_head`, `stores_manager`, `budget_investigation`, `principal_dg`, `grievance_officer`).

### 3. 🛠️ Track 1: Campus Repairs & Project Approvals (`CampusOpsWorkspace`)
- **Preventive & Reactive Workflows:** Scheduled maintenance calendars alongside zero-QR cascading `Block → Floor → Room → Asset` fault reporting and duplicate detection (`+1` affected count).
- **Execution Fork & Digital Registers:** Separates routine **Path A** repairs from **Path B (Two-Register)** projects (`Register 1: Work Plan` + `Register 2: Stores vs Purchase Cost`), routing approvals through `Dept Head → Budget → Investigation → Principal → Director General`.
- **Evidence-Gated Closure:** Live-camera `"After"` verification checks and asset repair/spend ledger updates.

### 4. 🔒 Track 2: Confidential Student Grievances (`GrievancePortalView`)
- **Strict Role Isolation:** Enforced in both UI and [`firestore.rules`](firestore.rules) — inaccessible to Track 1 operational/maintenance roles.
- **Confidential & Protected Reporting:** Supports Protected Identity and Anonymous modes with 16-character receipt codes, Conflict-of-Interest (COI) authority exclusion routing, statutory timeline clocks (**UGC 2023 SGRC**, **POSH 2015 ICC**, **Anti-Ragging**), and append-only audit logs.

---

## 🗂️ Project Structure

```text
├── api/
│   └── gemini.js                  # Serverless Gemini API proxy (keeps GEMINI_API_KEY private)
├── src/
│   ├── components/
│   │   ├── AiChatHero.jsx         # AI-first home prompt bar & live matching
│   │   ├── AuthPage.jsx           # Firebase Google + Email/Password login, signup & verification
│   │   ├── BrowseItemsView.jsx    # Lost & Found searchable catalog
│   │   ├── CampusOpsWorkspace.jsx # Track 1 repairs, approvals, stores & live verification
│   │   ├── CampusZonesView.jsx    # Campus drop-off locations & zone queries
│   │   ├── GrievancePortalView.jsx# Track 2 isolated confidential complaints
│   │   ├── MatchedCasesView.jsx   # Side-by-side Lost ↔ Found verification cards
│   │   ├── Navbar.jsx             # Responsive navigation & authenticated user bar
│   │   └── ui/                    # Reusable UI primitives, theme toggle & Figma Code Connect
│   ├── data/                      # Campus zones, departments, roles & statutory options
│   └── services/
│       ├── firebaseAuth.js        # Google Auth, Email/Password, verification & emailRegistry check
│       ├── firebaseClient.js      # Firebase App, Auth, Firestore & Storage initialization
│       ├── firebaseStore.js       # UID-scoped persistence & Firestore real-time subscriptions
│       ├── geminiMatcher.js       # Prompt parsing & match scoring engine
│       ├── campusOpsEngine.js     # Track 1 triage, Path A/B fork & approval logic
│       └── grievanceEngine.js     # COI routing, receipt generation & statutory clocks
├── firestore.rules                # Production Firestore security & isolation rules
├── firestore.indexes.json         # Firestore index definitions
├── storage.rules                  # Firebase Storage per-user upload rules
├── firebase.json                  # Firebase Auth, Firestore & Storage CLI config
├── vercel.json                    # Vercel build & /api rewrite config
└── .env.example                   # Environment variable template (keep secrets out of Git)
```

---

## ⚡ Local Setup

### 1. Clone & Install
```bash
git clone https://github.com/suyashx1/Nivarna.git
cd Nivarna
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your own Firebase Web App config and Gemini API key:

```bash
cp .env.example .env.local
```

> **Never commit `.env` or `.env.local`.** Both are excluded in `.gitignore`, and `GEMINI_API_KEY` is only read server-side by `api/gemini.js` (and the Vite dev proxy in `vite.config.js`).

### 3. Firebase Setup (Your Own Project)
1. Create a project in the [Firebase Console](https://console.firebase.google.com/) and register a Web App to get your `VITE_FIREBASE_*` values.
2. Enable **Email/Password** and **Google** providers under **Authentication → Sign-in method**, and add your local/deployed domains under **Authentication → Settings → Authorized domains**.
3. Provision **Cloud Firestore** and **Cloud Storage**, then deploy rules using the Firebase CLI:
   ```bash
   npx -y firebase-tools@latest login
   npx -y firebase-tools@latest use <YOUR_FIREBASE_PROJECT_ID>
   npx -y firebase-tools@latest deploy --only firestore,storage
   ```
4. *(Optional staff role assignment)* Newly registered accounts default to `student_faculty`. To grant staff access (such as `technician`, `dept_head`, or `grievance_officer`), update that user's `role` field in **Firestore → `users/{uid}`**.

### 4. Vercel Deployment
1. Import the repository in [Vercel](https://vercel.com/).
2. Add the environment variables from `.env.example` (`VITE_FIREBASE_*` plus server-side `GEMINI_API_KEY`) in **Project Settings → Environment Variables**.
3. Deploy — `vercel.json` routes `/api/*` to serverless functions and serves the Vite SPA from `dist/`.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local Vite dev server (`http://localhost:5173`) |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run all 20 Vitest unit tests (`campusWorkflows`, `firebaseAuth`, `geminiMatcher`) |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |

---

## 📄 License

See [LICENSE](LICENSE) for license details.
