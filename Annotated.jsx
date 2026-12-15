import React, { useMemo } from "react";
import { ACTION_VERBS, WEAK_PHRASES } from "../utils/analyzer.js";

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Marks up the resume like a reviewer would: weak phrases, numbers, strong verbs, missing keywords stay unmarked.
export default function Annotated({ text }) {
  const parts = useMemo(() => {
    const weak = WEAK_PHRASES.map(esc).join("|");
    const verbs = ACTION_VERBS.map(esc).join("|");
    const re = new RegExp(
      `(?<weak>\\b(?:${weak})\\b)|(?<num>(?:\\$|₹)?\\d+(?:\\.\\d+)?\\s?(?:%|x|k|m|\\+)?)|(?<verb>\\b(?:${verbs})\\b)`,
      "gi"
    );
    const out = [];
    let last = 0;
    let m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) out.push(text.slice(last, m.index));
      const g = m.groups;
      const cls = g.weak ? "mk-weak" : g.num ? "mk-num" : "mk-verb";
      out.push(<mark key={m.index} className={cls}>{m[0]}</mark>);
      last = m.index + m[0].length;
      if (m[0].length === 0) re.lastIndex++;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
  }, [text]);

  return (
    <div>
      <div className="legend">
        <span><mark className="mk-weak">weak phrase</mark></span>
        <span><mark className="mk-num">number</mark></span>
        <span><mark className="mk-verb">action verb</mark></span>
      </div>
      <pre className="paper">{parts}</pre>
    </div>
  );
}
