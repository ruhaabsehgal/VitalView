# VitalView Frontend

## Overview

VitalView's frontend is a single-screen React app that lets a user upload a
medical report PDF and see it turned into something readable: a patient
details card and a table of lab results, each tagged `Normal`, `High`,
`Low`, `Borderline`, or `Critical`. All the actual extraction and analysis
(PDF parsing, text cleanup, sending the text to Gemini) happens on the
backend — this app's job is purely to collect the file, show progress, and
render whatever structured result comes back.

## Tech stack

| Tool | Why it's here |
|---|---|
| **React 19 + Vite 8** | The app is a client-rendered SPA with no SEO/SSR requirement, so Vite's dev server (instant HMR) and plain `react`/`react-dom` were enough — no need for a meta-framework like Next.js for one screen. |
| **Tailwind CSS v4** | Styling is a handful of small components (a form, a card, a table). Utility classes meant not having to maintain a separate `.css` file per component, and v4's `@tailwindcss/vite` plugin needs no separate config file. |
| **axios** | Used only for its cleaner error shape (`error.response.data`) versus raw `fetch`, since the app has to distinguish "network/HTTP error" from "backend returned 200 but Gemini's output didn't parse" (see [API/backend integration](#apibackend-integration)). |
| **react-icons** (`react-icons/fi`) | A handful of Feather icons (upload cloud, spinner, alert triangle) instead of hand-rolled SVGs or an icon font. |
| **Plain React state (`useState`), no library** | See [State management](#state-management) — there's one piece of app state, so Redux/Zustand/Context would be pure overhead. |

No test runner is configured yet — see [Known limitations](#known-limitations--future-improvements).

## Folder structure

```
frontend/
├── src/
│   ├── api/
│   │   ├── httpClient.js         Configured axios instance (baseURL from env)
│   │   └── uploadReport.js       One function: builds FormData, POSTs /upload, returns response.data
│   ├── components/
│   │   ├── ReportUploadForm.jsx  File picker + submit button; knows nothing about request state
│   │   ├── PatientDetailsCard.jsx  Renders name/age/sex/pid from the parsed report
│   │   ├── LabResultsTable.jsx   Renders the laboratory_tests array as a table
│   │   ├── StatusBadge.jsx       Maps a lab result's status string to a colored pill
│   │   ├── LoadingIndicator.jsx  Spinner + message shown while the backend is working
│   │   └── ErrorNotice.jsx       Shown for both HTTP errors and Gemini parse failures
│   ├── hooks/
│   │   └── useReportUpload.js    Owns the upload lifecycle: idle → loading → success | error
│   ├── pages/
│   │   └── ReportAnalyzerPage.jsx  The one screen; wires the hook to the components above
│   ├── App.jsx                   Renders ReportAnalyzerPage — nothing else lives here yet
│   ├── main.jsx                  Standard Vite/React entry point (createRoot, StrictMode)
│   └── index.css                 Tailwind import + one base style
├── .env.example                  Documents VITE_API_BASE_URL
├── index.html                    Vite HTML shell (title: "VitalView")
├── vite.config.js                React + Tailwind Vite plugins
└── package.json
```

## Architecture & data flow

The app follows a strict one-way flow: the page owns state via a hook, the
hook is the only thing that calls the API layer, and components below the
page are given data as props and render it — no component reaches into the
API layer or global state on its own.

```
 ReportUploadForm                                     ReportAnalyzerPage
 (user picks a file,           onSubmit(file)          reads { status, report,
  clicks "Analyze")     ─────────────────────────►      errorMessage } from
        ▲                                                the hook below, and
        │                                                decides which of
        │                                                Form / Loading /
        │                                                Error / Results to
        │                                                render
        │
        │                                          ┌───────────────────────┐
        └──────────────────────────────────────────┤   useReportUpload()   │
                                                     │  idle → loading →     │
                                                     │  success | error      │
                                                     └───────────┬───────────┘
                                                                 │ calls
                                                                 ▼
                                                     ┌───────────────────────┐
                                                     │  api/uploadReport.js  │
                                                     │  POST /upload         │
                                                     │  (multipart FormData) │
                                                     └───────────┬───────────┘
                                                                 │ axios (httpClient.js)
                                                                 ▼
                                                        FastAPI backend
                                                     (PDF text → Gemini →
                                                      structured JSON)
                                                                 │
                                                                 ▼
                                          success ─── PatientDetailsCard
                                                   └── LabResultsTable → StatusBadge (per row)
```

Concretely: `ReportAnalyzerPage` calls `useReportUpload()` and gets back
`{ status, report, errorMessage, submitReport, reset }`. It passes
`submitReport` down to `ReportUploadForm` as `onSubmit`, and switches on
`status` to decide what to render (form, spinner, error, or results). No
other component talks to `useReportUpload` or the API directly.

## Key components

- **`useReportUpload` (hook, not a component, but the most important file
  in the app)** — the single state machine for the whole flow. Chose one
  hook over per-component `useState` specifically so there's exactly one
  place that can transition `status`, instead of the page and the form
  independently tracking "are we loading" and getting out of sync.

- **`ReportAnalyzerPage`** — the only page. Contains the one non-obvious
  piece of logic in the app: distinguishing a network/HTTP failure
  (`status === 'error'`) from a **successful** request where Gemini still
  failed to produce valid JSON (`status === 'success'` but
  `report.report.error` is set — see [API/backend integration](#apibackend-integration)).
  These look the same to the user ("something went wrong") but come from
  different places in `status`/`report`, so the page checks both.

- **`ReportUploadForm`** — deliberately stateless with respect to the
  request lifecycle. It only tracks which file is locally selected; whether
  a request is in flight is passed in via `isSubmitting`. This keeps the
  form reusable/testable without needing to mock the API.

- **`StatusBadge`** — the one place in the UI that encodes a business rule:
  which lab statuses count as a color-coded pill and what color. If the
  backend ever adds a new status value, this is the only file that needs a
  new entry (it falls back to a neutral gray style for anything
  unrecognized, so an unknown status never looks broken or invisible).

- **`ErrorNotice`** — shared by both failure modes above. It takes an
  optional `rawResponse` prop, used only for the Gemini-parse-failure case,
  so the user sees what Gemini actually returned instead of a dead-end
  "error" message.

## State management

All state is local `useState`, consolidated into one hook
(`useReportUpload`) rather than spread across components, and there is no
global state library (Redux, Zustand, Context-as-store, etc.).

**Why:** the entire app has exactly one piece of state that matters — the
status of the current upload/analysis request. There's no state that needs
to be shared across unrelated parts of the tree, no caching of previous
results, and no data that outlives a single page view. A global store would
add indirection (actions/selectors/providers) for a single hook's worth of
state. If VitalView grows a second screen that needs to share data (e.g. a
report history), that's the point at which lifting state into a Context or
adding a library would earn its cost — not before.

## API/backend integration

The frontend talks to exactly one backend endpoint:

- **`POST /upload`** — multipart `FormData` with a single `file` field
  (see `api/uploadReport.js`). The backend saves the PDF, extracts and
  cleans its text, sends it to Gemini, and responds with:
  ```json
  {
    "message": "...",
    "filename": "...",
    "raw_text": "...",
    "cleaned_text": "...",
    "report": {
      "patient_details": { "name": "", "age": "", "sex": "", "pid": "" },
      "laboratory_tests": [
        { "parameter": "", "value": "", "unit": "", "reference_range": "", "status": "" }
      ]
    }
  }
  ```

- **The backend has a second response shape for `report`** when Gemini's
  reply isn't valid JSON: `{ "error": "...", "raw_response": "..." }`,
  still returned with **HTTP 200** (the upload itself succeeded; only the
  parsing step failed). `ReportAnalyzerPage` checks for `report.report.error`
  to catch this — it is not visible as an HTTP error status.

**Data fetching pattern:** no data-fetching library (React Query, SWR,
etc.) — a single imperative POST triggered by a button click doesn't
benefit from caching, background refetching, or query invalidation, which
are what those libraries are for.

**Error handling:** `useReportUpload` catches request failures and reads
`error.response?.data?.detail`, falling back to a generic message if the
backend didn't send one. That message is rendered by the same
`ErrorNotice` component used for the Gemini-parse-failure case, just
without the `rawResponse` panel.

**Base URL:** `api/httpClient.js` reads `VITE_API_BASE_URL` from the
environment and falls back to `http://localhost:8000`, so `npm run dev`
works with zero setup against a locally running backend, and deploying
against a different backend URL is a single env var.

## Setup & running locally

The backend must already be running (see `backend/`) — by default this app
expects it at `http://localhost:8000`.

```bash
cd frontend
npm install
npm run dev       # starts the Vite dev server at http://localhost:5173
```

If your backend runs somewhere other than `http://localhost:8000`, copy
`.env.example` to `.env` and set `VITE_API_BASE_URL`.

Other scripts:

```bash
npm run build      # production build to dist/
npm run preview    # serve the production build locally
npm run lint       # ESLint (flat config, react-hooks + react-refresh rules)
```

There is no `npm test` — see below.

## Known limitations / future improvements

Being upfront about what's simplified, since this is a small project built
to demonstrate the flow end-to-end rather than a production app:

- **No automated tests.** No Vitest/Jest/RTL is set up. If extending this,
  `useReportUpload` and `StatusBadge`'s status→color mapping are the two
  highest-value things to cover first, since they contain the only real
  logic in the app.
- **No persistence or history.** Nothing is saved after you leave the page
  — refreshing loses the last result. There's no backend storage to persist
  to yet (`backend/app/main.py` writes the uploaded PDF to disk but never
  reads it back), so adding history would require backend work too, not
  just a frontend change.
- **No auth.** Anyone who can reach the app can upload a report; there's no
  concept of a user or account.
- **One file at a time, no drag-and-drop.** `ReportUploadForm` only
  supports a single-file `<input type="file">` click-to-browse.
- **Minimal client-side validation.** The file input restricts the OS
  picker to PDFs via `accept="application/pdf"`, but nothing stops a
  renamed non-PDF file from being submitted — the backend would just fail
  to extract text from it, and the user would see a generic error rather
  than a specific "that's not a PDF" message.
- **No retry/backoff.** A failed request requires the user to manually
  re-submit; there's no automatic retry for transient network failures.
- **CORS is hardcoded to `http://localhost:5173`** in the backend — moving
  this to a real deployment means adding the deployed frontend's origin to
  `backend/app/main.py`'s `CORSMiddleware` config.
- **No loading progress.** Large PDFs or a slow Gemini response just show
  an indeterminate spinner, not upload/analysis progress.
