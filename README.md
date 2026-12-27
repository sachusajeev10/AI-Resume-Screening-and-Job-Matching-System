# AI Resume Screening and Job Matching System

ResumeRank is a single-user local dashboard built with React, Vite, Tailwind, FastAPI and the supplied scikit-learn pipeline.

## Project layout

- `frontend/` contains the React app, Vite configuration, npm dependencies and generated build.
- `backend/` contains the FastAPI app, parsers, Python requirements and fitted pipeline.
- `tests/` contains automated tests with generated inputs.
- `sample-resumes/` contains optional fictional resumes, previews and a sample job for manual testing.
- `offline-data/` contains the original resume metadata and vectors for offline matching only.

The sample and offline data folders stay local and are excluded from Git. Neither is required to run the web app.

## Start on Windows

Run these commands from the project root with Python 3.13 and Node 22.16 or newer. Keep the trusted export files `tfidf_vectorizer.joblib`, `stop_words.joblib`, `skills_list.joblib` and `skill_aliases.joblib` in `backend/final_nlp_model/`. Joblib can execute code when loaded. Never accept model artifacts from uploaders. All artifacts are intentionally ignored by Git. A fresh clone requires copying those four files separately.

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r backend/requirements-dev.txt
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run build
.venv\Scripts\python -m uvicorn backend.main:app --host 127.0.0.1 --port 8010 --no-access-log
```

Open http://127.0.0.1:8010. After setup only the last command is needed. Stop with Ctrl+C. For hot reload, start the API on port 8000 and run `npm.cmd --prefix frontend run dev` in a second terminal. Run tests with `.venv\Scripts\python -m unittest discover -s tests -v`.

## Review workflow

Enter up to 12,000 characters and select up to 20 text PDFs or DOCX files (5 MiB each, 20 MiB total, 30 PDF pages, 100,000 extracted characters per file). Encrypted PDFs and scans without text require conversion. Tables, unusual layouts and images can affect extraction. Remove an unreadable file and retry the batch.

The browser sends JSON to POST /api/screen with job text, integer cosine weight (0–100) and files containing kind (pdf or docx) and base64 data. The API returns zero-based upload IDs, ranks, score components and skill sets. Filenames stay in the browser. No model fitting occurs. The optional offline pipeline path still supports the original reference corpus.

Relevance defaults to 60% TF-IDF cosine similarity and 40% recognized job skill coverage. Aliases count once per canonical skill. If only one signal is available it gets full weight. If neither is available the job is rejected. Ties preserve upload order. Rankings export the filtered list with original ranks. Analytics covers the full batch.

Scores reflect wording and a limited vocabulary. They cannot establish qualifications or hiring likelihood. Check original documents for overlooked evidence and possible bias. No automated hiring or rejection actions are included.

## Privacy and deployment

Keep the service on loopback. Uploads are processed in memory without a database, third-party calls or application file storage. Resume contents may include personal information. Reset or reload clears the active UI session. Only theme preference persists in local storage. CSV downloads include filenames and skill results, so keep them private and outside synced folders.

This local app has no login. Before network deployment add authentication, authorization, TLS, rate limits and isolated document parsing with CPU, time and memory limits. File size limits alone cannot prevent resource exhaustion. Disable request body logging and temporary upload buffering in any upstream proxy. Review model vocabulary for private training data before distributing artifacts.
"# AI-Resume-Screening-and-Job-Matching-System" 
