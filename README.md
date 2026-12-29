# OmniChat AI

## Structure
    backend/   app.py, requirements.txt, .env.example
    frontend/  index.html, package.json, configs, .env.example
      src/     main.jsx, App.jsx, index.css, components/{Sidebar,Message,Quiz}.jsx

## 1. Free API key
Open https://aistudio.google.com, sign in, choose "Get API key" and create one.
Check there which models your free tier allows; change GEMINI_MODEL if needed.

## 2. Run locally (Python 3.10+, Node 18+)
    cd backend
    python -m venv venv
    source venv/bin/activate      # Windows: venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env          # add your key
    python app.py

New terminal:

    cd frontend
    npm install
    cp .env.example .env
    npm run dev

## 3. Backend on Render
Push to GitHub. New > Web Service, pick the repo.
- Root Directory: backend
- Build: pip install -r requirements.txt
- Start: gunicorn app:app --timeout 120
- Environment: GEMINI_API_KEY, GEMINI_MODEL
- Instance type: Free

## 4. Frontend on Vercel
Import the same repo, Root Directory: frontend, preset Vite.
Add VITE_API_URL = your Render URL (no trailing slash), then deploy.
Finally set FRONTEND_ORIGIN on Render to your Vercel URL.

## Notes
- Free Render services sleep when idle, so the first reply can be slow.
- Your public backend has no login, so anyone who finds the URL can use your quota.
- Documents use keyword retrieval (no embeddings), so ask in the document's language. Files are cleared on reload.
- Agent Mode uses 3 API requests per question.
- Confidence and source are the model's self-report, not a measured accuracy.
- Do not upload private documents on the free tier; Google may use that data.
- Export PDF opens the print dialog; choose "Save as PDF".

## Architecture
React -> POST /api/chat -> Flask -> Gemini (JSON output)
- PDF/notes: pypdf -> overlapping chunks -> top keyword matches -> prompt
- CSV: Gemini picks columns and aggregation; pandas computes the chart numbers
- Agent Mode: analyst -> critic -> architect, one request each, output passed forward
- latency_ms: measured in Flask (summed across agents)
