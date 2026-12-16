# Aprixia — Clinical Overview Frontend

A pixel-accurate, production-quality React + TypeScript clinical overview dashboard for the **Aprixia** Childhood Apraxia of Speech (CAS) AI Screening & Acoustic Analysis platform.

---

## 🌟 Architecture & Highlights

- **Framework**: React 18+ / 19, TypeScript, Vite.
- **Styling**: Tailwind CSS v4 + Design Tokens with Manrope clinical typography.
- **Visuals & Charts**: Recharts line trends with dual series (Completed & Elevated Flags) with responsive sizing and custom axis highlighting.
- **Routing**: React Router with placeholder routes for `/patients`, `/assessments`, `/assessments/new`, and `/reports`.
- **State & Data**: Decoupled TanStack Query architecture with fallback demonstration dataset (`src/data/dashboardMockData.ts`) and configured Axios client (`src/services/api.ts`).
- **Clinical Integrity**: Completely isolated from the existing Python/Streamlit/ML acoustic feature extraction pipeline. No changes made to root application files.
- **Accessibility & Responsiveness**: Tested across desktop (1440×900, 1366×768), tablet, and mobile viewports with horizontal scroll and responsive card transformations.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (tested with Node v24)
- npm 9+

### Installation & Development

```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies (if not already installed)
npm install

# Start Vite development server
npm run dev
```

### Production Build

```bash
cd frontend
npm run build
npm run preview
```

---

## 📁 Directory Structure

```text
frontend/
├── src/
│   ├── app/
│   │   ├── App.tsx             # Root query provider & app shell
│   │   └── router.tsx          # React Router v6 definitions
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx   # Ambient container & global layout
│   │   │   └── TopNavigation.tsx # Clean top bar (No bell, no avatar)
│   │   │
│   │   ├── dashboard/
│   │   │   ├── DashboardHeader.tsx # "Clinical Overview" & "+ New Assessment"
│   │   │   ├── StatCard.tsx        # 4 KPI statistic cards
│   │   │   ├── ScreeningTrends.tsx # Recharts dual-series line chart
│   │   │   ├── AssessmentInsights.tsx # Efficiency & clinical flag insights
│   │   │   └── RecentAssessments.tsx  # Responsive clinical assessments table
│   │   │
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       └── StatusBadge.tsx # Status pill styling (Completed, Pending, In Review)
│   │
│   ├── data/
│   │   └── dashboardMockData.ts # Isolated demonstration metrics
│   │
│   ├── pages/
│   │   ├── Dashboard.tsx        # Clinical Overview screen
│   │   ├── Patients.tsx         # Patient cohort archive placeholder
│   │   ├── Assessments.tsx      # Assessments archive placeholder
│   │   ├── Reports.tsx          # Diagnostic reports & exports placeholder
│   │   └── NewAssessment.tsx    # Intake workflow route
│   │
│   ├── services/
│   │   └── api.ts               # Axios client with fallback to mock data
│   │
│   ├── styles/
│   │   ├── globals.css          # Design tokens & base styling
│   │   └── dashboard.css        # Layout, spacing, typography & responsive CSS
│   │
│   ├── types/
│   │   └── dashboard.ts         # TypeScript interfaces
│   │
│   └── main.tsx                 # Vite entry point
├── package.json
└── vite.config.ts
```

---

## 🔒 Safety Guarantee

This React frontend is strictly isolated inside `./frontend/`. It does not modify:
- Any Python code in `ml-child-speech-disorder-classification/`
- Streamlit `app.py`
- openSMILE eGeMAPSv02 or HuBERT Layer 9 feature pipelines
- Scalers, model weights (`cas_classifier.joblib`), or audio files.
