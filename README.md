# VitalView

VitalView turns a text-based lab report PDF into a patient details card and a table of lab results. The React frontend uploads the PDF to a FastAPI backend, which extracts the text with PyMuPDF and asks Gemini to return structured results.

## Run locally

You'll need Python 3.10 or newer, Node.js 24 LTS with npm, and a [Gemini API key](https://aistudio.google.com/apikey).

### Backend

From the project root, run:

```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
```

Set `GEMINI_API_KEY` in `backend/.env`. The default model is `gemini-3.5-flash`. Set `GEMINI_MODEL` to use another Gemini model that supports structured output. Keep the key in the backend environment.

```sh
python -m uvicorn app.main:app --reload --port 8000
```

On Windows PowerShell, use `py -m venv .venv`, `.\.venv\Scripts\Activate.ps1`, and `Copy-Item .env.example .env` for the corresponding setup commands.

The API serves an availability check at [http://localhost:8000](http://localhost:8000) and interactive API docs at [http://localhost:8000/docs](http://localhost:8000/docs). Report analysis requires a valid Gemini key.

### Frontend

Open a second terminal from the project root and run:

```sh
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). If the API uses a different URL, copy `frontend/.env.example` to `frontend/.env`, update `VITE_API_BASE_URL`, and restart Vite. The API allows requests from localhost and 127.0.0.1 on the default Vite development and preview ports.

## Try an upload

Create a PDF with selectable text using fictional values, or export the following example from a text editor:

```text
Patient name: Sample Patient
Patient ID: DEMO-001
Hemoglobin: 13.2 g/dL | Reference range: 12.0–16.0 g/dL | Normal
```

Select the PDF in VitalView and click **Analyze Report**. You can also try `POST /upload` in the API docs using the multipart `file` field. Uploads are limited to 10 MB. Scanned PDFs need OCR before upload.

The API sends extracted report text to Google Gemini and returns it alongside the structured results. Use synthetic or de-identified reports for local testing. Compare the extracted values with the original report before relying on them.

## Frontend checks

Run lint and build from the `frontend/` folder, then start the preview if you want to try the build locally.

```sh
npm run lint
npm run build
npm run preview
```

The production build goes to `frontend/dist/`. The preview server defaults to [http://localhost:4173](http://localhost:4173) and uses the same backend.

## Deploy to Google Cloud Run

From the repository root, use the Google Cloud CLI with a billing-enabled
project. Create a Secret Manager secret named `vitalview-gemini-api-key` and
grant the Cloud Run runtime service account `roles/secretmanager.secretAccessor`
on that secret.

```sh
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com --project PROJECT_ID
gcloud meta list-files-for-upload
gcloud run deploy vitalview --source . --project PROJECT_ID --region REGION \
  --service-account RUNTIME_SERVICE_ACCOUNT_EMAIL \
  --no-allow-unauthenticated --set-secrets GEMINI_API_KEY=vitalview-gemini-api-key:1
gcloud run services proxy vitalview --project PROJECT_ID --region REGION
```

Use an account with Cloud Run Invoker access to open the local URL printed
by the proxy. The service serves the UI and upload API at the same origin.
`GET /healthz` checks service availability. The source upload includes only
build files and application code. Local environment files and uploaded
reports stay out of the build.
