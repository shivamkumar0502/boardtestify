import { ArrowUpRight } from "lucide-react";
import { getLanguage, useLanguage } from "@boardtestify/i18n";

// Chapter-wise MCQs live in the static app at frontend/public/class10,
// so they open without the API and without login.
const SUBJECTS = [
  ["science", "विज्ञान", "Science", 16],
  ["maths", "गणित", "Mathematics", 15],
  ["social", "सामाजिक विज्ञान", "Social Science", 32],
  ["hindi", "हिंदी", "Hindi", 29],
  ["sanskrit", "संस्कृत", "Sanskrit", 14],
  ["english", "अंग्रेज़ी", "English", 16],
];

export function Class10Practice() {
  useLanguage();
  const hi = getLanguage() === "hi";
  return (
    <section
      className="panel class10-practice"
      aria-labelledby="class10-heading"
    >
      <h2 id="class10-heading">
        {hi ? "कक्षा 10 के अध्यायवार टेस्ट" : "Class 10 chapter-wise tests"}
      </h2>
      <p className="muted">
        {hi
          ? "विषय चुनें और तुरंत शुरू करें। लॉगिन की ज़रूरत नहीं।"
          : "Pick a subject and start right away. No login needed."}
      </p>
      <div className="class10-subjects">
        {SUBJECTS.map(([id, hindi, english, chapters]) => (
          <a key={id} href={`/class10/index.html#${id}`}>
            <span>
              <strong>{hi ? hindi : english}</strong>
              <small className="muted">
                {hi ? `${chapters} अध्याय` : `${chapters} chapters`}
              </small>
            </span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
