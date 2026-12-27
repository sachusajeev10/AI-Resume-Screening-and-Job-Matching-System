import { useState } from "react";
import { Download, Plus } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { download } from "./api";

function Chart({ title, data }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {data.length ? (
        <ResponsiveContainer
          width="100%"
          height={Math.max(240, 40 * data.length)}
        >
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 20, right: 24 }}
          >
            <XAxis type="number" allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="name"
              width={110}
              interval={0}
              tick={{ fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: "var(--soft)" }}
              contentStyle={{ background: "var(--card)" }}
            />
            <Bar
              dataKey="Resumes"
              fill="#8064f9"
              radius={[0, 6, 6, 0]}
              maxBarSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <p>No recognized job skills.</p>
      )}
    </section>
  );
}

export default function Results({ result, tab, clear, go }) {
  const { rows, skills, terms } = result;
  const [query, search] = useState(""),
    [min, filter] = useState(0),
    [skill, select] = useState("");
  const visible = rows.filter(
    (r) =>
      r.score >= min &&
      (!skill || r.matched.includes(skill)) &&
      [r.name, ...r.matched]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const buckets = [0, 20, 40, 60, 80].map((n) => ({
    name: n === 80 ? "80–100%" : n + "–<" + (n + 20) + "%",
    Resumes: rows.filter(
      (r) => Math.min(4, Math.floor(r.score / 20)) === n / 20,
    ).length,
  }));
  return (
    <>
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1>{tab === 1 ? "Candidate rankings" : "Analytics"}</h1>
        <div className="flex gap-2 flex-wrap">
          <button className="browse" onClick={clear}>
            <Plus />
            New screening
          </button>
          <button
            className="primary"
            disabled={!visible.length}
            onClick={() => download(visible, result)}
          >
            <Download />
            Export CSV
          </button>
        </div>
      </div>
      <p className="my-5">
        {!terms
          ? "No vocabulary overlap with the model. Using skill match only."
          : !skills.length
            ? "No recognized job skills. Using cosine similarity only."
            : result.weight +
              "% cosine similarity · " +
              (100 - result.weight) +
              "% skill match."}{" "}
        Scores measure relevance, not hiring probability. Review each resume
        before deciding.
      </p>
      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        {[
          ["Resumes", rows.length],
          [
            "Average relevance",
            (rows.reduce((a, r) => a + r.score, 0) / rows.length).toFixed(1) +
              "%",
          ],
          ["Recognized job skills", skills.length],
        ].map(([k, v]) => (
          <div key={k} className="card">
            {k}
            <h1>{v}</h1>
          </div>
        ))}
      </div>
      {tab === 2 ? (
        <>
          <div className="grid md:grid-cols-2 gap-5 items-start">
            <Chart title="Relevance distribution" data={buckets} />
            <Chart
              title="Resumes by matched skill"
              data={skills
                .map((name) => ({
                  name,
                  Resumes: rows.filter((r) => r.matched.includes(name)).length,
                }))
                .sort((a, b) => b.Resumes - a.Resumes)}
            />
          </div>
          <button className="browse mt-4" onClick={() => go(1)}>
            View rankings
          </button>
        </>
      ) : (
        <>
          <div className="filters flex gap-3 flex-wrap items-center mb-4">
            <input
              type="search"
              className="grow"
              aria-label="Search"
              placeholder="Search filenames or matched skills"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Matched skill"
              value={skill}
              onChange={(e) => select(e.target.value)}
            >
              <option value="">All skills</option>
              {skills.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select
              aria-label="Minimum score"
              onChange={(e) => filter(+e.target.value)}
            >
              {[0, 20, 40, 60, 80].map((n) => (
                <option key={n} value={n}>
                  {n ? n + "% and above" : "All scores"}
                </option>
              ))}
            </select>
            {visible.length} of {rows.length}
          </div>
          {visible.map((r) => (
            <article key={r.id} className="card mb-3 grid md:grid-cols-2 gap-4">
              <div>
                <h2 className="break-all">
                  <span>#{r.rank}</span>
                  {r.name}
                </h2>
                <p>
                  <b>{r.score}% relevance</b> · Cosine{" "}
                  {terms ? r.similarity + "%" : "N/A"} · Skills{" "}
                  {r.coverage === null ? "N/A" : r.coverage + "%"}
                </p>
              </div>
              <div>
                <div className="skills">
                  Matched{" "}
                  {r.matched.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                  {!r.matched.length && "—"}
                </div>
                <div className="skills missing">
                  Missing{" "}
                  {r.missing.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                  {!r.missing.length && "—"}
                </div>
              </div>
            </article>
          ))}
          {!visible.length && <p>No resumes match these filters.</p>}
        </>
      )}
    </>
  );
}
