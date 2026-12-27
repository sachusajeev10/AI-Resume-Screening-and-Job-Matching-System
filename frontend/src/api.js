function encode(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () =>
      reject(new Error("Could not read the selected file."));
    reader.onload = () =>
      resolve({
        kind: file.name.split(".").pop().toLowerCase(),
        data: reader.result.split(",")[1],
      });
    reader.readAsDataURL(file);
  });
}
export async function screen(job, files, weight) {
  const body = JSON.stringify({
    job,
    weight,
    files: await Promise.all(files.map(encode)),
  });
  const response = await fetch("/api/screen", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.rows)
    throw new Error(
      data?.detail || "Screening failed. Check that the local API is running.",
    );
  return {
    ...data,
    weight,
    rows: data.rows.map((row) => ({ ...row, name: files[row.id].name })),
  };
}

export function download(rows, result) {
  const csv = [
    [
      "Rank",
      "Resume",
      "Relevance % (human review only)",
      "Cosine %",
      "Skill match %",
      "Matched",
      "Missing",
      "Effective cosine weight %",
    ],
    ...rows.map((r) => [
      r.rank,
      r.name,
      r.score,
      r.similarity,
      r.coverage ?? "N/A",
      r.matched.join(", "),
      r.missing.join(", "),
      !result.terms ? 0 : result.skills.length ? result.weight : 100,
    ]),
  ]
    .map((row) =>
      row
        .map(
          (value) =>
            '"' +
            String(value)
              .replace(/^[\s\u0000-\u001f]*[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv" }));
  a.download = "resume-rankings.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
