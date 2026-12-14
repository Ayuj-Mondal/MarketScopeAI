# MarketScope AI — Frontend

An interactive financial analytics, technical charting, and stock forecasting web application built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

> **Disclaimer:** MarketScope AI is an educational and analytical tool. Predictions, sentiment scores, and model comparisons are experimental and should not be considered financial or investment advice.

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4
- **Routing:** React Router v7 (`react-router-dom`)
- **Charting:** TradingView Lightweight Charts v5 (`lightweight-charts`) & Recharts (`recharts`)
- **Icons:** Lucide React (`lucide-react`)

---

## Prerequisites

Before downloading and running this project, make sure you have the following installed:

1. **Node.js (v20.0.0 or newer recommended)** — [Download Node.js LTS](https://nodejs.org/)
2. **npm** (bundled with Node.js)
3. **Git** — [Download Git](https://git-scm.com/)

Verify your versions in a terminal:

```bash
node -v
npm -v
```

---

## Step-by-Step Local Setup

### 1. Clone or Download the Repository

```bash
git clone <YOUR_GITHUB_REPO_URL>
cd <YOUR_REPO_FOLDER_NAME>
```

*(If you downloaded the ZIP from GitHub instead, extract it and open a terminal inside the extracted folder.)*

### 2. Install All Dependencies

All required libraries (`react-router-dom`, `lightweight-charts`, `recharts`, `lucide-react`, `tailwindcss`, etc.) are already declared in `package.json`. Install everything in one command:

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` into a local `.env` file:

**macOS / Linux:**
```bash
cp .env.example .env
```

**Windows (Command Prompt):**
```cmd
copy .env.example .env
```

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

By default, `.env.example` runs the frontend in **Demo Mode (`VITE_DATA_MODE="mock"`)** so the app works immediately without needing a backend server:

```env
VITE_API_BASE_URL="http://localhost:8000/api/v1"
VITE_DATA_MODE="mock"
```

### 4. Start the Development Server

```bash
npm run dev
```

The app will start on **http://localhost:3000**.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server on port `3000`. |
| `npm run build` | Builds the production bundle into `dist/`. |
| `npm run preview` | Previews the production build locally. |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`). |

---

## Folder Structure

```text
src/
├── components/
│   ├── charts/        # TradingView Lightweight Charts & Recharts components
│   ├── common/        # Logo, Modal, Toast notifications, Disclaimer banner
│   └── layout/        # Collapsible Sidebar, TopBar, and AppLayout shell
├── context/
│   └── AppContext.tsx # Theme, localStorage watchlist, settings, and toasts
├── data/              # Static/deterministic demo data (kept separate from API calls)
│   ├── mockNews.ts
│   ├── mockPredictions.ts
│   └── mockStocks.ts
├── pages/
│   ├── Overview.tsx
│   ├── StockAnalysis.tsx
│   ├── StockPrediction.tsx
│   ├── NewsSentiment.tsx
│   ├── Chatbot.tsx
│   ├── HelpTutorials.tsx
│   └── Settings.tsx
├── services/          # Dedicated API layer ready for FastAPI integration
│   ├── api.ts
│   ├── chatbotService.ts
│   ├── newsService.ts
│   ├── predictionService.ts
│   └── stockService.ts
├── types/
│   └── index.ts       # Provisional TypeScript interfaces for frontend & API data
└── utils/
    └── format.ts      # Currency, percentage, volume, and horizon formatters
```

---

## Connecting a FastAPI Backend

All UI components read data exclusively through `src/services/` rather than importing mock files directly. When your backend is ready:

1. **Set Environment Variables** in `.env`:
   ```env
   VITE_API_BASE_URL="http://localhost:8000/api/v1"
   VITE_DATA_MODE="api"
   ```
   *(You can also toggle between **Demo Mode (Mock)** and **FastAPI Backend** at runtime from the **Settings** page in the UI.)*

2. **Enable CORS in FastAPI** so requests from `http://localhost:3000` are permitted:
   ```python
   from fastapi.middleware.cors import CORSMiddleware

   app.add_middleware(
       CORSMiddleware,
       allow_origins=["http://localhost:3000"],
       allow_credentials=True,
       allow_methods=["*"],
       allow_headers=["*"],
   )
   ```

3. **Align Endpoint Paths & Schemas:**
   - Update provisional endpoint paths in `src/services/stockService.ts`, `predictionService.ts`, `newsService.ts`, and `chatbotService.ts`.
   - Adjust TypeScript response shapes in `src/types/index.ts` to match your finalized FastAPI Pydantic schemas.

---

## Troubleshooting

- **Port `3000` is already in use:** Stop the process using port `3000` or override the port temporarily via `npx vite --port=3001`.
- **Dependency or install errors:** Ensure Node.js is `v20+`, delete `node_modules` and `package-lock.json`, and run `npm install` again.
- **Type errors after editing:** Run `npm run lint` to inspect TypeScript diagnostics before committing changes.
