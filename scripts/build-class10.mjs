// Class 10 MCQ practice app (/class10/) ka data banata hai.
// content/class10/questions.json badalne ke baad: node scripts/build-class10.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const out = new URL("../frontend/public/class10/data/", import.meta.url);
const { subjects } = JSON.parse(
  readFileSync(
    new URL("../content/class10/questions.json", import.meta.url),
    "utf8",
  ),
);
const ids = new Set();
const errors = [];
mkdirSync(out, { recursive: true });
const index = subjects.map((s) => {
  const rows = [];
  const groups = s.groups.map((g) => ({
    name: g.name,
    chapters: g.chapters.map((c) => {
      for (const q of c.questions) {
        if (ids.has(q.id)) errors.push(`Same id do baar: ${q.id}`);
        ids.add(q.id);
        if (!q.id.startsWith(`${c.id}-q`))
          errors.push(`Id chapter se match nahi: ${q.id}`);
        if (q.options.length !== 4 || new Set(q.options).size !== 4)
          errors.push(`Options galat: ${q.id}`);
        if (!(q.answer >= 0 && q.answer < 4))
          errors.push(`Answer galat: ${q.id}`);
      }
      rows.push(
        `${JSON.stringify(c.id)}:[\n${c.questions.map((q) => JSON.stringify(q)).join(",\n")}]`,
      );
      return { id: c.id, no: c.no, name: c.name, n: c.questions.length };
    }),
  }));
  writeFileSync(new URL(`${s.id}.json`, out), `{${rows.join(",\n")}}`);
  return { id: s.id, name: s.name, english: s.english, groups };
});
writeFileSync(new URL("index.json", out), JSON.stringify({ subjects: index }));
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Sab theek hai. ${ids.size} questions`);
