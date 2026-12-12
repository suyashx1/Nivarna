# Nivarna — AI Campus Lost & Found (Frontend Boilerplate)

**Nivarna** is an AI-first Campus Lost & Found frontend boilerplate built with **React + Vite + Tailwind CSS**.

## Core User Experience

- **AI-First Home Screen:** Opens directly to a ChatGPT/Gemini-style prompt bar where students describe what they found or lost in plain English (e.g., *"I found a blue bottle near the Main Library"*).
- **Simulated Gemini Keyword Sorting:** Extracts intent (`found` / `lost`), item category, color, and campus zone keywords, then compares them against the mock Firebase dataset.
- **Top Bar & Responsive Burger Menu:** Includes **AI Finder**, **Matched Cases**, **Browse Items**, **Campus Zones**, and **Report Item**.
- **Frontend-Only Ready for Backend:** All data is currently mocked and persisted in `localStorage` via:
  - `src/services/geminiMatcher.js` — replace with your Gemini API / Cloud Function keyword extraction & matching endpoint.
  - `src/services/firebaseStore.js` — replace with Firebase Firestore & Firebase Storage SDK calls.

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start Vite development server
- `npm run build` — Build production bundle
- `npm test` — Run Vitest unit tests
