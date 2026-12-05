import { useEffect, useState } from "react";
import { CalendarDays, ExternalLink, MapPin } from "lucide-react";
import { team, type Content, type Language } from "../content";
import { cn, currentFtcSeason, formatDay } from "../lib";
import { Placeholder, Reveal } from "./ui";

const API = "https://api.ftcscout.org/rest/v1";

type FtcEvent = { code: string; name: string; type: string; city: string | null; start: string; end: string };
type CalendarData = { events: FtcEvent[]; tolqyn: Set<string> };

let request: Promise<CalendarData> | null = null;

function loadCalendar(season: number) {
  request ??= (async () => {
    const [events, ours] = await Promise.all([
      fetch(`${API}/events/search/${season}?region=KZ`).then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<FtcEvent[]>;
      }),
      fetch(`${API}/teams/${team.number}/events/${season}`)
        .then((response) => (response.ok ? (response.json() as Promise<{ eventCode: string }[]>) : []))
        .catch(() => []),
    ]);
    return {
      events: events.sort((a, b) => a.start.localeCompare(b.start) || a.name.localeCompare(b.name)),
      tolqyn: new Set(ours.map((entry) => entry.eventCode)),
    };
  })();
  request.catch(() => {
    request = null;
  });
  return request;
}

/** Local calendar day as YYYY-MM-DD, to compare with event dates. */
const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000);

function countdown(days: number, language: Language, text: Content) {
  if (days === 0) return text.calendarToday;
  if (language === "kk") return days === 1 ? "Ертең" : `${days} күннен кейін`;
  return new Intl.RelativeTimeFormat(language === "ru" ? "ru" : "en", { numeric: "auto" }).format(days, "day");
}

/** Every FTC event of the current season in Kazakhstan, pulled live from FTC Scout. */
export function EventsCalendar({ text, language }: { text: Content; language: Language }) {
  const season = currentFtcSeason();
  const [data, setData] = useState<CalendarData | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  useEffect(() => {
    let alive = true;
    loadCalendar(season).then(
      (result) => alive && setData(result),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, [season]);

  if (failed) return null;

  const now = today();
  const upcoming = data?.events.filter((event) => event.end >= now) ?? [];
  const past = (data?.events.filter((event) => event.end < now) ?? []).reverse();
  const list = tab === "upcoming" ? upcoming : past;
  const types = text.eventTypes as Record<string, string>;

  return (
    <Reveal className="calendar">
      <div className="calendar__head">
        <div>
          <h3>
            <CalendarDays aria-hidden="true" />
            {text.calendarTitle}
          </h3>
          <p>{text.calendarText}</p>
        </div>
        <div className="calendar__tabs" role="group" aria-label={text.calendarTitle}>
          <button type="button" aria-pressed={tab === "upcoming"} onClick={() => setTab("upcoming")}>
            {text.calendarUpcoming}
            {data && <span>{upcoming.length}</span>}
          </button>
          <button type="button" aria-pressed={tab === "past"} onClick={() => setTab("past")}>
            {text.calendarPast}
            {data && <span>{past.length}</span>}
          </button>
        </div>
      </div>

      {!data ? (
        <div className="calendar__list" aria-hidden="true">
          {[0, 1, 2].map((slot) => (
            <div key={slot} className="calendar__event">
              <Placeholder widths={[30, 70]} />
            </div>
          ))}
        </div>
      ) : list.length === 0 ? (
        <p className="calendar__empty">{text.calendarEmpty}</p>
      ) : (
        <ol className="calendar__list">
          {list.map((event) => {
            const ongoing = event.start <= now && event.end >= now;
            const days = daysBetween(now, event.start);
            const ours = data.tolqyn.has(event.code);
            return (
              <li key={event.code}>
                <a
                  className={cn("calendar__event", ours && "is-ours", tab === "past" && "is-past")}
                  href={`https://ftcscout.org/events/${season}/${event.code}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="calendar__date">
                    <strong>{formatDay(event.start, language)}</strong>
                    {event.end !== event.start && <small>– {formatDay(event.end, language)}</small>}
                  </span>
                  <span className="calendar__info">
                    <span className="calendar__name">{event.name}</span>
                    <span className="calendar__meta">
                      {event.city && (
                        <span>
                          <MapPin aria-hidden="true" />
                          {event.city}
                        </span>
                      )}
                      <span className="pill">{types[event.type] ?? event.type}</span>
                      {ours && <span className="pill pill--captain">{text.calendarTolqyn}</span>}
                    </span>
                  </span>
                  {tab === "upcoming" && (
                    <span className={cn("calendar__when", (ongoing || days <= 7) && "is-soon")}>
                      {ongoing ? text.calendarNow : countdown(days, language, text)}
                    </span>
                  )}
                  <ExternalLink aria-hidden="true" className="calendar__arrow" />
                </a>
              </li>
            );
          })}
        </ol>
      )}
    </Reveal>
  );
}
