import base64
import json
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from starlette.concurrency import run_in_threadpool
from starlette.middleware.trustedhost import TrustedHostMiddleware

from .final_nlp_model.nlp_pipeline import match_resumes
from .documents import extract

app = FastAPI(title="AI Resume Screening and Job Matching System", docs_url=None, redoc_url=None)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "testserver"])
MAX_BODY = 28 * 1024**2


@app.middleware("http")
async def privacy(request: Request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    return response


def screen(body):
    try:
        payload = json.loads(body)
        job = payload["job"]
        weight = payload["weight"]
        files = payload["files"]
        if (not isinstance(job, str) or not 1 <= len(job.strip()) <= 12000
                or len(job) > 12000 or type(weight) is not int or not 0 <= weight <= 100
                or not isinstance(files, list) or not 1 <= len(files) <= 20):
            raise ValueError
    except (KeyError, TypeError, ValueError, RecursionError):
        raise HTTPException(400, "Provide a job description, valid weights and 1–20 resumes.") from None

    texts = []
    total = 0
    for i, item in enumerate(files):
        try:
            data = base64.b64decode(item["data"], validate=True)
            total += len(data)
            texts.append(extract(data, item["kind"]))
        except Exception:
            raise HTTPException(422, f"Resume #{i+1} could not be read. Use a text-based PDF or DOCX up to 5 MB and 30 PDF pages.") from None
        if total > 20 * 1024**2:
            raise HTTPException(413, "Upload up to 20 MB in total.")

    try:
        result = match_resumes(job, len(texts), weight/100, (100-weight)/100, uploaded_texts=texts)
    except ValueError:
        raise HTTPException(422, "Include recognizable terms or skills in the job description.") from None
    skills = result.attrs["job_skills"]
    return {
        "skills": skills, "terms": result.attrs["has_terms"],
        "rows": [
            dict(id=r.ID, rank=r.rank, score=round(r.hybrid_score, 2),
                 similarity=round(r.match_percentage, 2),
                 coverage=round(r.skill_match_percentage, 2) if skills else None,
                 matched=sorted(r.matched_skills), missing=sorted(r.missing_skills))
            for r in result.itertuples()
        ]
    }


@app.post("/api/screen")
async def analyze(request: Request):
    # Stream a bounded JSON body to avoid multipart temporary files.
    if request.headers.get("content-type", "").split(";")[0] != "application/json":
        raise HTTPException(415, "Expected JSON.")
    body = bytearray()
    async for chunk in request.stream():
        if len(body) + len(chunk) > MAX_BODY:
            raise HTTPException(413, "Upload up to 20 MB in total.")
        body.extend(chunk)
    return await run_in_threadpool(screen, body)


dist = Path(__file__).resolve().parents[1] / "frontend" / "dist"
if dist.is_dir():
    app.mount("/", StaticFiles(directory=dist, html=True))
