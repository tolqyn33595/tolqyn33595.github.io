import { useEffect, useState } from "react";
import { ChartColumn, ExternalLink } from "lucide-react";
import { team, type Content, type Language } from "../content";
import { cn } from "../lib";
import { Placeholder, Reveal, StatusDot } from "./ui";

const API = "https://api.ftcscout.org/rest/v1";
/** FTC Scout names a season by its starting year: 2026 = 2026–27. */
const SEASONS = [2026, 2025];
const seasonLabel = (season: number) => `${season}–${String(season + 1).slice(2)}`;

type EventStats = { rank: number; wins: number; losses: number; ties: number; qualMatchesPlayed: number } | null;
type TeamEvent = { eventCode: string; stats: EventStats };
type EventInfo = { code: string; name: string; start: string };
type QuickStat = { value: number; rank: number };
type QuickStats = { tot: QuickStat; auto: QuickStat; dc: QuickStat; eg: QuickStat } | null;

type SeasonData = {
  events: { code: string; name: string; start: string; stats: EventStats }[];
  quick: QuickStats;
};

const cache = new Map<number, Promise<SeasonData>>();

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API}${path}`);
  if (!response.ok) throw new Error(`${response.status} ${path}`);
  return (await response.json()) as T;
}

function loadSeason(season: number) {
  let job = cache.get(season);
  if (!job) {
    job = (async () => {
      const [events, quick] = await Promise.all([
        getJson<TeamEvent[]>(`/teams/${team.number}/events/${season}`),
        getJson<QuickStats>(`/teams/${team.number}/quick-stats?season=${season}`).catch(() => null),
      ]);
      const infos = await Promise.all(
        events.map((event) =>
          getJson<EventInfo>(`/events/${season}/${event.eventCode}`).catch(() => ({ code: event.eventCode, name: event.eventCode, start: "" })),
        ),
      );
      return {
        quick,
        events: events
          .map((event, index) => ({ code: event.eventCode, name: infos[index].name, start: infos[index].start, stats: event.stats }))
          .sort((a, b) => a.start.localeCompare(b.start)),
      };
    })();
    job.catch(() => cache.delete(season));
    cache.set(season, job);
  }
  return job;
}

const locales: Record<Language, string> = { en: "en-GB", kk: "kk-KZ", ru: "ru-RU" };
const kazakhMonths = ["қаң.", "ақп.", "нау.", "сәу.", "мам.", "мау.", "шіл.", "там.", "қыр.", "қаз.", "қар.", "жел."];

/** Season results pulled live from FTC Scout, so the numbers are always current and never typed by hand. */
export function LiveStats({ text, language }: { text: Content; language: Language }) {
  const [season, setSeason] = useState(SEASONS[0]);
  const [state, setState] = useState<{ season: number; data: SeasonData | null; failed: boolean } | null>(null);

  useEffect(() => {
    let alive = true;
    loadSeason(season).then(
      (data) => alive && setState({ season, data, failed: false }),
      () => alive && setState({ season, data: null, failed: true }),
    );
    return () => {
      alive = false;
    };
  }, [season]);

  const current = state?.season === season ? state : null;
  const data = current?.data ?? null;
  const played = data?.events.filter((event) => event.stats && event.stats.qualMatchesPlayed > 0) ?? [];
  const sum = (key: "wins" | "losses" | "ties" | "qualMatchesPlayed") =>
    played.reduce((total, event) => total + (event.stats?.[key] ?? 0), 0);
  const best = played.reduce<(typeof played)[number] | null>(
    (top, event) => (!top || (event.stats?.rank ?? 1e9) < (top.stats?.rank ?? 1e9) ? event : top),
    null,
  );
  const quick = data?.quick ?? null;
  const parts = quick
    ? [
        { label: text.statsAuto, value: quick.auto.value },
        { label: text.statsTeleop, value: quick.dc.value },
        { label: text.statsEndgame, value: quick.eg.value },
      ]
    : [];
  const partsTotal = parts.reduce((total, part) => total + Math.max(0, part.value), 0) || 1;
  const date = (iso: string) => {
    if (!iso) return "";
    const value = new Date(iso);
    // Browsers often lack Kazakh month names, so they are spelled out here.
    if (language === "kk") return `${value.getUTCDate()} ${kazakhMonths[value.getUTCMonth()]} ${value.getUTCFullYear()}`;
    return new Intl.DateTimeFormat(locales[language], { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(value);
  };
  const profile = `https://ftcscout.org/teams/${team.number}`;

  return (
    <Reveal className="stats">
      <div className="stats__head">
        <div>
          <h3>
            <ChartColumn aria-hidden="true" />
            {text.statsTitle}
          </h3>
          <p className="stats__source">
            <StatusDot />
            {text.statsSource}
          </p>
        </div>
        <div className="stats__seasons" role="group" aria-label={text.statsTitle}>
          {SEASONS.map((value) => (
            <button key={value} type="button" aria-pressed={season === value} onClick={() => setSeason(value)}>
              {seasonLabel(value)}
            </button>
          ))}
        </div>
      </div>

      {!current ? (
        <div className="stats__tiles" aria-hidden="true">
          {[0, 1, 2, 3].map((slot) => (
            <div key={slot} className="stats__tile">
              <Placeholder widths={[40, 70]} />
            </div>
          ))}
        </div>
      ) : current.failed ? null : played.length === 0 ? (
        <p className="stats__empty">{text.statsEmpty}</p>
      ) : (
        <>
          <div className="stats__tiles">
            <div className="stats__tile">
              <span>{text.statsMatches}</span>
              <strong>{sum("qualMatchesPlayed")}</strong>
            </div>
            <div className="stats__tile">
              <span>{text.statsRecord}</span>
              <strong>
                {sum("wins")} – {sum("losses")}
                {sum("ties") > 0 && <small> ({sum("ties")})</small>}
              </strong>
            </div>
            <div className="stats__tile">
              <span>{text.statsBestRank}</span>
              <strong>#{best?.stats?.rank}</strong>
              <small>{best?.name}</small>
            </div>
            {quick && (
              <div className="stats__tile" title={text.statsOprHint}>
                <span>{text.statsOpr}</span>
                <strong>{quick.tot.value.toFixed(1)}</strong>
                <small>{text.statsOprHint}</small>
              </div>
            )}
          </div>

          {quick && (
            <div className="stats__split" aria-label={text.statsOpr}>
              <div className="stats__bar" aria-hidden="true">
                {parts.map((part, index) => (
                  <span key={part.label} className={`stats__bar-part stats__bar-part--${index}`} style={{ flexGrow: Math.max(0, part.value) / partsTotal }} />
                ))}
              </div>
              <ul>
                {parts.map((part, index) => (
                  <li key={part.label}>
                    <i className={`stats__dot stats__bar-part--${index}`} aria-hidden="true" />
                    {part.label}
                    <b>{part.value.toFixed(1)}</b>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="stats__events">
            <h4>{text.statsEvents}</h4>
            <ol>
              {played.map((event) => (
                <li key={event.code}>
                  <span className="stats__event-date">{date(event.start)}</span>
                  <span className="stats__event-name">{event.name}</span>
                  <span className={cn("stats__event-rank", (event.stats?.rank ?? 99) <= 3 && "is-top")}>
                    {text.statsRank} #{event.stats?.rank}
                  </span>
                  <span className="stats__event-record">
                    {event.stats?.wins}–{event.stats?.losses}
                    {(event.stats?.ties ?? 0) > 0 ? `–${event.stats?.ties}` : ""}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </>
      )}

      <a className="stats__link" href={profile} target="_blank" rel="noreferrer">
        {text.statsOpen}
        <ExternalLink aria-hidden="true" />
      </a>
    </Reveal>
  );
}
