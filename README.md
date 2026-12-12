<div align="center">

# ✨ Nivarna

### AI-First Campus Lost & Found Platform

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=060913)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-Tested-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License](https://img.shields.io/github/license/suyashx1/Nivarna?style=for-the-badge&color=10B981)](LICENSE)

**Lost something on campus—or found someone's gear? Just ask Nivarna.**

Nivarna opens directly to a ChatGPT/Gemini-style AI prompt bar where students describe found or lost items in plain English. Intended to pair **Google Gemini API** keyword extraction with a **Google Firebase** backend, this frontend boilerplate ships with interactive mock matching, rich case views, and local persistence out of the box.

[Features](#-features) • [How Matching Works](#-how-matching-works) • [Project Structure](#-project-structure) • [Quick Start](#-quick-start) • [Backend Integration](#-backend-integration-roadmap)

</div>

---

## 🚀 Features

- **🤖 AI-First Home Screen (`AiChatHero`)**  
  Lands directly on an AI prompting bar with quick-try campus prompts, photo attachment previews, and conversational match cards displaying item photos, confidence scores, location details, and handover instructions.
- **🍔 Top Navigation Notch & Responsive Burger Drawer (`Navbar`)**  
  Single-line glassmorphic header paired with a slide-down burger menu providing instant access to **AI Finder**, **Matched Cases**, **Browse Items**, **Campus Zones**, **Report Item**, and **Reset Demo**.
- **🔀 AI Matched Cases (`MatchedCasesView`)**  
  Side-by-side **Lost ↔ Found** pairing cards showing AI confidence bars, shared Gemini keyword bridges, and one-click verification.
- **🗂️ Filterable Campus Directory (`BrowseItemsView`)**  
  Instant search and filtering by item status (`All`, `Lost`, `Found`, `Claimed`), category (`Bottles & Gear`, `Electronics`, `IDs & Keys`, `Bags & Apparel`, `Study & Eyewear`), and campus zone.
- **📍 Campus Zones & Drop-Off Desks (`CampusZonesView`)**  
  Building-by-building overview (`Main Library`, `Engineering Block`, `Student Union`, `Central Cafeteria`, `Sports Complex`, `Hostel Quad`) with official handover desk locations and one-click AI queries.
- **📝 Interactive Report & Claim Flows (`ReportModal`, `ItemDetailModal`)**  
  Create new Lost/Found reports (with local photo upload or preset item artwork) and mark items as claimed—persisted in `localStorage` so new reports are immediately searchable in the AI chat.

---

## 🧠 How Matching Works

When a user types a message such as:
> *"I found a blue bottle near the Main Library"*

```mermaid
flowchart LR
    A["User Prompt<br/>'I found a blue bottle near the Main Library'"] --> B["Gemini Keyword Extraction<br/>intent: found · color: blue · item: bottle · zone: Main Library"]
    B --> C["Firebase Index Comparison<br/>Score item type, color, zone & Lost/Found pairing"]
    C --> D{"Match Found?"}
    D -- Yes --> E["Show Photo & Details<br/>'I found this bottle reported as lost on Nivarna!'"]
    D -- No --> F["Offer One-Click<br/>Pre-Filled Item Report"]
```

---

## 📁 Project Structure

```text
Nivarna/
├── public/
│   ├── favicon.svg
│   └── items/                  # Offline-safe SVG item illustrations
├── src/
│   ├── components/
│   │   ├── AiChatHero.jsx      # AI-first home chatbot & match cards
│   │   ├── BrowseItemsView.jsx # Filterable campus Lost & Found directory
│   │   ├── CampusZonesView.jsx # Campus buildings & handover desks
│   │   ├── ItemDetailModal.jsx # Full item details & claim verification
│   │   ├── MatchedCasesView.jsx# Side-by-side Lost ↔ Found case pairs
│   │   ├── Navbar.jsx          # Top bar & responsive burger menu drawer
│   │   └── ReportModal.jsx     # Report Lost/Found item modal
│   ├── data/
│   │   └── mockCampusData.js   # Campus zones, categories, mock items & cases
│   ├── services/
│   │   ├── firebaseStore.js    # localStorage mock store (Firebase-ready)
│   │   ├── geminiMatcher.js    # Keyword extraction & ranking engine (Gemini-ready)
│   │   └── geminiMatcher.test.js # Vitest unit tests for matching & store
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

---

## ⚡ Quick Start

### Prerequisites
- **Node.js** `18+` (tested on Node `v24`)
- **npm** `9+`

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/suyashx1/Nivarna.git
cd Nivarna

# 2. Install dependencies
npm install

# 3. Start the Vite dev server
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run Vitest unit tests (`src/services/geminiMatcher.test.js`) |

---

## 🔌 Backend Integration Roadmap

This repository is intentionally **frontend-only** right now. The service layer is structured so you can plug in Google Gemini and Firebase without rewriting UI components:

1. **Google Gemini API (`src/services/geminiMatcher.js`)**  
   Replace `extractKeywordsWithGemini` and `matchPromptAgainstCampusItems` with a call to a serverless endpoint / Firebase Cloud Function that invokes Gemini (e.g., `gemini-2.5-flash` structured JSON output) to extract `{ intent, primaryItem, colors, zone, keywords }`.
2. **Google Firebase (`src/services/firebaseStore.js`)**  
   Swap `localStorage` helpers with Firebase Modular SDK v10+ calls:
   - **Cloud Firestore:** store `items` and `matchedCases` collections with real-time `onSnapshot` listeners.
   - **Firebase Storage:** upload user-submitted item photos and store `downloadURL` on each item document.
   - **Firebase Auth:** restrict reporting and claim verification to verified campus emails.

---

<div align="center">

Built with ❤️ for campus communities · **Nivarna**

</div>
