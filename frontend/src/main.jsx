import React, { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ScanLine,
  ListOrdered,
  ChartNoAxesCombined,
  Moon,
  Sun,
  CircleHelp,
  BriefcaseBusiness,
  Files,
  CloudUpload,
  SlidersHorizontal,
  Sparkles,
  ShieldCheck,
  X,
  FileText,
  LoaderCircle,
  RotateCcw,
  ArrowRight,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import Artwork from "./Artwork";
const Results = React.lazy(() => import("./Results"));
import { screen } from "./api";

const tabs = [
  ["Screening", ScanLine],
  ["Rankings", ListOrdered],
  ["Analytics", ChartNoAxesCombined],
];
function App() {
  const [tab, go] = useState(0),
    [dark, toggle] = useState(localStorage.theme === "dark");
  const [job, setJob] = useState(""),
    [files, setFiles] = useState([]),
    [weight, setWeight] = useState(60);
  const [result, setResult] = useState(null),
    [busy, setBusy] = useState(false),
    [error, warn] = useState(""),
    [drag, hover] = useState(false);
  const picker = useRef(),
    help = useRef();
  function edit() {
    setResult(null);
    warn("");
  }
  function clear() {
    edit();
    setJob("");
    setFiles([]);
    setWeight(60);
    go(0);
  }
  function add(list) {
    hover(false);
    if (busy || !list.length) return;
    const all = [...files, ...list];
    if (
      all.some(
        (f) => !/^.+\.(pdf|docx)$/i.test(f.name) || !f.size || f.size > 5242880,
      )
    )
      return warn("Choose non-empty PDF or DOCX files up to 5 MB each.");
    if (all.length > 20 || all.reduce((s, f) => s + f.size, 0) > 20971520)
      return warn("Choose up to 20 files totaling 20 MB or less.");
    edit();
    setFiles(all);
  }
  async function run() {
    if (!job.trim() || !files.length)
      return warn(
        "Add a job description and at least one resume to start screening.",
      );
    warn("");
    setBusy(true);
    try {
      setResult(await screen(job, files, weight));
      go(1);
      window.scrollTo(0, 0);
    } catch (e) {
      warn(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={dark ? "dark" : ""}>
      <header>
        <div className="wrap flex items-center justify-between flex-wrap">
          <button
            className="brand flex items-center gap-2.5"
            onClick={() => go(0)}
          >
            <span>
              <svg
                width="27"
                height="27"
                viewBox="0 0 28 28"
                fill="none"
                stroke="white"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 7h11M4 13h8M4 19h5M13 19l4 4 8-11" />
              </svg>
            </span>
            ResumeRank
          </button>
          <nav className="flex">
            {tabs.map(([label, Icon], i) => (
              <button
                key={label}
                className={tab === i ? "active" : ""}
                onClick={() => go(i)}
              >
                <Icon />
                {label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <button
              className="help flex items-center gap-2"
              aria-label="How it works"
              onClick={() => help.current.showModal()}
            >
              <CircleHelp />
              <span>How it works</span>
            </button>
            <i />
            <button
              className="icon"
              aria-label="Toggle dark mode"
              onClick={() => {
                localStorage.theme = dark ? "light" : "dark";
                toggle(!dark);
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {tab === 0 ? (
          <>
            <section className="hero">
              <Artwork />
              <div className="relative">
                <h1>New screening</h1>
                <p>
                  Match resumes to a job description and rank candidates with
                  AI.
                </p>
              </div>
            </section>
            <fieldset disabled={busy}>
              <div className="grid md:grid-cols-2 gap-5">
                <section className="card">
                  <h2>
                    <span>
                      <BriefcaseBusiness />
                    </span>
                    Job description
                  </h2>
                  <p>Paste the role requirements and desired skills.</p>
                  <div className="editor">
                    <textarea
                      aria-label="Job description"
                      value={job}
                      onChange={(e) => {
                        edit();
                        setJob(e.target.value);
                      }}
                      maxLength={12000}
                      placeholder="Paste your job description here…"
                    />
                    <div className="flex justify-between">
                      <button
                        onClick={() => {
                          edit();
                          setJob("");
                        }}
                      >
                        {job ? "Clear" : ""}
                      </button>
                      {job.length.toLocaleString("en-US")} / 12,000
                    </div>
                  </div>
                </section>
                <section className="card">
                  <h2>
                    <span>
                      <Files />
                    </span>
                    Upload resumes
                  </h2>
                  <p>Add up to 20 resumes in PDF or DOCX format.</p>
                  <input
                    hidden
                    ref={picker}
                    type="file"
                    multiple
                    accept=".pdf,.docx"
                    onChange={(e) => {
                      add(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  <button
                    className={"drop " + (drag ? "drag" : "")}
                    onDragOver={(e) => {
                      e.preventDefault();
                      hover(true);
                    }}
                    onDragLeave={() => hover(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      add(e.dataTransfer.files);
                    }}
                    onClick={() => picker.current.click()}
                  >
                    <span className="cloud">
                      <CloudUpload size={27} />
                    </span>
                    <strong>Drag and drop resumes here</strong>
                    <small>PDF or DOCX · Max 5 MB per file</small>
                    <span className="browse">Browse files</span>
                  </button>
                  {files.length > 0 && (
                    <div className="mt-3 max-h-44 overflow-auto">
                      {files.map((f, i) => (
                        <div className="file flex items-center gap-2" key={i}>
                          <FileText />
                          <span className="truncate grow">
                            {i + 1}. {f.name}
                          </span>
                          <button
                            aria-label={"Remove " + f.name}
                            onClick={() => {
                              edit();
                              setFiles(files.filter((_, j) => i !== j));
                            }}
                          >
                            <X />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
              <section className="card weights grid items-center gap-6">
                <div>
                  <h2>
                    <span>
                      <SlidersHorizontal />
                    </span>
                    Scoring weights
                  </h2>
                  <p>Adjust how resumes are ranked.</p>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <label htmlFor="weight">
                      Cosine similarity <b>{weight}%</b>
                    </label>
                    <label htmlFor="weight">
                      Skill match <b>{100 - weight}%</b>
                    </label>
                  </div>
                  <input
                    id="weight"
                    type="range"
                    aria-label="Cosine similarity percentage"
                    value={weight}
                    style={{ "--weight": weight + "%" }}
                    onChange={(e) => {
                      edit();
                      setWeight(+e.target.value);
                    }}
                  />
                </div>
                <button className="primary" onClick={run}>
                  {busy ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    <Sparkles />
                  )}
                  {busy ? "Screening…" : "Run screening"}
                  {!busy && <ArrowRight />}
                </button>
              </section>
            </fieldset>
            {error && (
              <p role="alert" className="text-center mt-4 text-rose-500">
                {error}
              </p>
            )}
            <div className="privacy flex flex-wrap items-center justify-center gap-2">
              <ShieldCheck />
              Resumes are processed locally and never saved by the app.
              {(files.length > 0 || job) && (
                <button
                  disabled={busy}
                  className="flex items-center gap-1"
                  onClick={clear}
                >
                  <RotateCcw />
                  Reset
                </button>
              )}
            </div>
          </>
        ) : result ? (
          <React.Suspense fallback={<p>Loading results…</p>}>
            <Results
              key={tab}
              result={result}
              tab={tab}
              clear={clear}
              go={go}
            />
          </React.Suspense>
        ) : (
          <section className="card text-center">
            <h1>{tabs[tab][0]}</h1>
            <p>
              {busy
                ? "Screening resumes…"
                : "Run a screening to see your results here."}
            </p>
            <button className="primary mx-auto mt-6" onClick={() => go(0)}>
              Back to screening
            </button>
          </section>
        )}
      </main>
      <dialog ref={help} className="card m-auto max-w-lg">
        <button
          className="float-right"
          aria-label="Close"
          onClick={() => help.current.close()}
        >
          <X />
        </button>
        <h2>How it works</h2>
        <p>AI Resume Screening and Job Matching System</p>
        <p>
          1. Paste the role description and add text-based resumes. The batch
          limit is 20 MB. Scanned images need OCR first.
        </p>
        <p>
          2. The fitted TF-IDF model compares wording using cosine similarity.
          Skill match measures the share of recognized job skills found in each
          resume, including known aliases. The default blend is 60% similarity
          and 40% skills.
        </p>
        <p>
          3. Review the original documents. Scores indicate relevance, not
          hiring probabilities. Missing skills may reflect vocabulary or parsing
          limits.
        </p>
        <p>
          Reset or reload to clear the session. Reports contain filenames and
          skill data. Store them privately.
        </p>
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
