import { useState } from "react";
import { BookA, Search } from "lucide-react";
import type { Content, Language } from "../content";
import { glossary } from "../data/glossary";
import { Reveal } from "./ui";

const PREVIEW_COUNT = 8;

/** Searchable FTC dictionary for newcomers, shown in the site language. */
export function Glossary({ text, language }: { text: Content; language: Language }) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);

  const needle = query.trim().toLocaleLowerCase();
  const matches = needle
    ? glossary.filter(
        (entry) =>
          entry.term.toLocaleLowerCase().includes(needle) ||
          Object.values(entry.text).some((value) => value.toLocaleLowerCase().includes(needle)),
      )
    : glossary;
  const visible = needle || expanded ? matches : matches.slice(0, PREVIEW_COUNT);

  return (
    <Reveal className="glossary">
      <div className="glossary__head">
        <div>
          <h3>
            <BookA aria-hidden="true" />
            {text.glossaryTitle}
          </h3>
          <p>{text.glossaryText}</p>
        </div>
        <label className="glossary__search">
          <Search aria-hidden="true" />
          <span className="sr-only">{text.glossarySearch}</span>
          <input
            type="search"
            value={query}
            placeholder={text.glossarySearch}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      {visible.length ? (
        <dl className="glossary__list">
          {visible.map((entry) => (
            <div key={entry.term} className="glossary__item">
              <dt>{entry.term}</dt>
              <dd lang={language}>{entry.text[language]}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="glossary__empty">{text.glossaryNothing}</p>
      )}

      {!needle && matches.length > PREVIEW_COUNT && (
        <button type="button" className="glossary__more" onClick={() => setExpanded((value) => !value)}>
          {expanded ? text.glossaryShowLess : `${text.glossaryShowAll} (${matches.length})`}
        </button>
      )}
    </Reveal>
  );
}
