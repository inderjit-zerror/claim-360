import reveal from "./reveal.module.css";

// a piece that opens with punctuation belongs to the word before it:
// [{ accent: "expertise" }, ", and"] reads "expertise, and", not "expertise , and"
const OPENS_WITH_PUNCTUATION = /^[,.;:!?)\]]/;

// One line of pieces -> a list of words. A word is a list of parts, because a
// gold word can carry plain punctuation (and the other way round).
function toWords(line) {
  const words = [];
  for (const piece of line) {
    const accent = typeof piece !== "string";
    const tokens = (accent ? piece.accent : piece).split(" ").filter(Boolean);
    tokens.forEach((text, index) => {
      if (index === 0 && words.length && OPENS_WITH_PUNCTUATION.test(text)) {
        words[words.length - 1].push({ text, accent });
      } else {
        words.push([{ text, accent }]);
      }
    });
  }
  return words;
}

/**
 * A heading whose words come in one after another. Put it inside an element
 * marked data-reveal (see useReveal.js).
 *
 * lines: a list of lines; each line is a list of pieces, a plain string or
 *        { accent: "..." } for the words shown in gold.
 * On small screens the lines run together and wrap wherever they need to.
 */
const RevealWords = ({ lines, accentClass = "text-gold" }) => {
  const rows = lines.map(toWords);
  // number of words before each line, so the delays keep counting up
  const before = rows.map((_, index) => rows.slice(0, index).reduce((count, row) => count + row.length, 0));

  return rows.map((row, r) => (
    <span key={r} className="lg:block">
      {row.map((word, w) => (
        <span key={w}>
          <span className={reveal.word} style={{ "--i": before[r] + w }}>
            {word.map((part, p) =>
              part.accent ? (
                <span key={p} className={accentClass}>
                  {part.text}
                </span>
              ) : (
                part.text
              )
            )}
          </span>
          {w < row.length - 1 || r < rows.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  ));
};

export default RevealWords;
