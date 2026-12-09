import { lazy, Suspense, useState } from "react";
import {
  ArrowDownToLine,
  Box,
  Cog,
  Crown,
  HeartHandshake,
  Lightbulb,
  Maximize2,
  Medal,
  Pencil,
  Plus,
  ScanEye,
  Target,
  Trash2,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import { team, type Content, type Language } from "../content";
import { asset } from "../asset";
import { robotSubsystems, type SubsystemIcon } from "../data/robot";
import { localize, type Award, type OutreachItem, type TeamMember } from "../data/team";
import { cn } from "../lib";
import { EventsCalendar } from "./EventsCalendar";
import { Glossary } from "./Glossary";
import { HelpForm } from "./HelpForm";
import { LiveStats } from "./LiveStats";
import { Container, Heading, Placeholder, Reveal, Squiggle, StatusDot, TolqynMark } from "./ui";

const RobotViewer = lazy(() => import("./RobotViewer"));

type EditLabels = Content["edit"];

function CardActions({ labels, onEdit, onRemove }: { labels: EditLabels; onEdit: () => void; onRemove: () => void }) {
  return (
    <div className="card-actions">
      <button type="button" onClick={onEdit} aria-label={labels.edit} title={labels.edit}>
        <Pencil aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => window.confirm(labels.removeConfirm) && onRemove()}
        aria-label={labels.remove}
        title={labels.remove}
      >
        <Trash2 aria-hidden="true" />
      </button>
    </div>
  );
}

function AddCard({ label, onClick, className }: { label: string; onClick: () => void; className?: string }) {
  return (
    <button type="button" className={cn("add-card", className)} onClick={onClick}>
      <span className="add-card__icon">
        <Plus aria-hidden="true" />
      </span>
      {label}
    </button>
  );
}

/* ───────────────────────────── 01 · Team ───────────────────────────── */

const ROSTER_MIN = 4;

export function TeamSection({
  text,
  language,
  members,
  editMode,
  onAdd,
  onEdit,
  onRemove,
}: {
  text: Content;
  language: Language;
  members: TeamMember[];
  editMode: boolean;
  onAdd: () => void;
  onEdit: (member: TeamMember) => void;
  onRemove: (id: string) => void;
}) {
  const emptySlots = editMode ? 0 : Math.max(0, ROSTER_MIN - members.length);
  const mentors = members.filter((member) => member.mentor);
  const crew = members.filter((member) => !member.mentor);

  return (
    <section id="team" className="section section--deep">
      <Container>
        <div className="team__intro">
          <Reveal>
            <Heading index="01" label={text.teamLabel} title={text.teamTitle} />
            <div className="team__copy">
              {text.teamText.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <HomeBase text={text} />
          </Reveal>
        </div>

        {mentors.length > 0 && (
          <div className="mentors">
            <p className="mentors__label">{language === "kk" ? "Менторлар" : language === "ru" ? "Менторы" : "Mentors"}</p>
            <ul className="crew crew--mentors">
              {mentors.map((member, index) => (
                <Reveal as="li" key={member.id} delay={(index % 4) * 0.07}>
                  <article className="crew-card crew-card--mentor has-photo">
                    <div className="crew-card__photo">
                      <MemberPhoto src={member.photo} alt={localize(member.name, language)} />
                    </div>
                    <div className="crew-card__caption">
                      <span className="pill pill--mentor">
                        <HeartHandshake aria-hidden="true" />
                        {language === "kk" ? "Ментор" : language === "ru" ? "Ментор команды" : "Team mentor"}
                      </span>
                      <h3>{localize(member.name, language)}</h3>
                    </div>
                  </article>
                </Reveal>
              ))}
            </ul>
          </div>
        )}

        <ul className="crew">
          {crew.map((member, index) => (
            <Reveal as="li" key={member.id} delay={(index % 4) * 0.07}>
              <article className={cn("crew-card", member.photo && "has-photo")}>
                <div className="crew-card__photo">
                  {member.photo ? (
                    <MemberPhoto src={member.photo} alt={localize(member.name, language)} />
                  ) : (
                    <PhotoPlaceholder />
                  )}
                  {editMode && <CardActions labels={text.edit} onEdit={() => onEdit(member)} onRemove={() => onRemove(member.id)} />}
                </div>
                <div className="crew-card__caption">
                  {localize(member.role, language) && (
                    <span className={cn("pill", member.captain && "pill--captain")}>
                      {member.captain && <Crown aria-hidden="true" />}
                      {localize(member.role, language)}
                    </span>
                  )}
                  <h3>{localize(member.name, language)}</h3>
                </div>
                {localize(member.bio, language) && <p className="crew-card__bio">{localize(member.bio, language)}</p>}
              </article>
            </Reveal>
          ))}
          {Array.from({ length: emptySlots }, (_, slot) => (
            <Reveal as="li" key={`slot-${slot}`} delay={((members.length + slot) % 4) * 0.07}>
              <div className="crew-card crew-card--empty" aria-hidden="true">
                <div className="crew-card__photo">
                  <PhotoPlaceholder />
                  <div className="crew-card__caption">
                    <Placeholder widths={[40, 70]} />
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
          {editMode && (
            <li>
              <AddCard label={text.edit.addMember} onClick={onAdd} className="add-card--crew" />
            </li>
          )}
        </ul>
      </Container>
    </section>
  );
}

function PhotoPlaceholder() {
  return (
    <div className="photo-placeholder">
      <span className="photo-placeholder__ring" />
      <TolqynMark />
    </div>
  );
}

function MemberPhoto({ src, alt }: { src: string; alt: string }) {
  return (
    <>
      <img className="crew-card__photo-backdrop" src={src} alt="" aria-hidden="true" loading="lazy" draggable={false} />
      <img className="crew-card__photo-image" src={src} alt={alt} loading="lazy" draggable={false} />
    </>
  );
}

function HomeBase({ text }: { text: Content }) {
  return (
    <figure className="home-base">
      <img
        className="home-base__photo"
        src={asset("images/school-103.webp")}
        width={1280}
        height={960}
        alt={`${text.homeBaseName}, ${text.location}`}
        loading="lazy"
      />
      <figcaption>
        <span className="home-base__label">
          <StatusDot />
          {text.homeBase}
        </span>
        <strong>{text.homeBaseName}</strong>
        <span className="home-base__meta">
          {text.location} · {team.coordinates}
        </span>
      </figcaption>
    </figure>
  );
}

/* ───────────────────────────── 02 · Robot ───────────────────────────── */

const subsystemIcons: Record<SubsystemIcon, LucideIcon> = {
  drivetrain: Cog,
  intake: ArrowDownToLine,
  shooter: Target,
  vision: ScanEye,
  frame: Box,
};

/** The CAD screen recording in the viewer frame. Plays silently on a loop; with reduced motion it waits for a click. */
function RobotVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <div className="viewer viewer--video">
      <video
        src={src}
        poster={poster}
        aria-label={label}
        muted
        loop
        playsInline
        autoPlay={!reduceMotion}
        controls={reduceMotion}
        preload={reduceMotion ? "none" : "auto"}
      />
    </div>
  );
}

export function RobotSection({ text }: { text: Content }) {
  const [active, setActive] = useState(0);
  const current = robotSubsystems[active];

  return (
    <section id="robot" className="section section--ink">
      <Container>
        <Reveal>
          <Heading index="02" label={text.robotLabel} title={text.robotTitle} />
        </Reveal>

        <div className="robot">
          <Reveal className="robot__viewer">
            {!team.robotModelUrl && team.robotVideo ? (
              <RobotVideo {...team.robotVideo} label={text.robotTitle.join("")} />
            ) : (
              <Suspense fallback={<div className="viewer viewer--loading" />}>
                <RobotViewer
                  modelUrl={team.robotModelUrl}
                  labels={{
                    dragToRotate: text.dragToRotate,
                    zoomIn: text.zoomIn,
                    zoomOut: text.zoomOut,
                    cameraPresets: text.cameraPresets,
                  }}
                />
              </Suspense>
            )}
          </Reveal>

          <Reveal className="robot__side" delay={0.1}>
            <div role="tablist" aria-label={text.subsystemsLabel} className="systems">
              {robotSubsystems.map((system, index) => {
                const Icon = subsystemIcons[system.icon];
                return (
                  <button
                    key={system.code}
                    id={`tab-${system.code}`}
                    role="tab"
                    type="button"
                    aria-selected={index === active}
                    aria-controls="robot-panel"
                    onClick={() => setActive(index)}
                    className={cn("system", index === active && "is-active")}
                  >
                    <Icon aria-hidden="true" />
                    {text.subsystems[index]}
                  </button>
                );
              })}
            </div>

            <div id="robot-panel" role="tabpanel" aria-labelledby={`tab-${current.code}`} className="specs">
              <h3 key={current.code}>{text.subsystems[active]}</h3>
              <dl>
                {current.specs.length
                  ? current.specs.map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))
                  : [58, 44, 66, 50].map((width) => (
                      <div key={width} aria-hidden="true">
                        <Placeholder widths={[width]} />
                        <Placeholder widths={[width * 0.6]} className="placeholder-lines--end" />
                      </div>
                    ))}
              </dl>
              {current.tags.length > 0 && (
                <ul className="specs__tags">
                  {current.tags.map((tag) => (
                    <li key={tag} className="pill">
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/* ───────────────────────────── 03 · Awards ───────────────────────────── */

const isWinner = (placement: string) => /winner|quota|квота|1st|first|1-?е|1 место|жеңімпаз|чемпион|победител/i.test(placement);

export function AwardsSection({
  text,
  language,
  awards,
  editMode,
  onAdd,
  onOpen,
  onEdit,
  onRemove,
}: {
  text: Content;
  language: Language;
  awards: Award[];
  editMode: boolean;
  onAdd: () => void;
  onOpen: (award: Award) => void;
  onEdit: (award: Award) => void;
  onRemove: (id: string) => void;
}) {
  const slots = editMode ? 0 : Math.max(0, 3 - awards.length);
  return (
    <section id="awards" className="section section--deep">
      <Container>
        <Reveal>
          <Heading index="03" label={text.awardsLabel} title={text.awardsTitle} />
        </Reveal>

        <ul className="awards">
          {awards.map((award, index) => {
            const placement = localize(award.placement, language);
            const Icon = isWinner(placement) ? Trophy : Medal;
            return (
              <Reveal as="li" key={award.id} delay={(index % 3) * 0.07}>
                <article className="award">
                  <button type="button" className="award__open" onClick={() => onOpen(award)} aria-label={`${text.viewCertificate}: ${localize(award.title, language)}`}>
                    <span className="award__image">
                      {award.certificate ? <img src={award.certificate} alt="" loading="lazy" /> : <TolqynMark />}
                      <span aria-hidden="true" className="award__zoom">
                        <Maximize2 />
                      </span>
                    </span>
                    <span className="award__body">
                      {placement && (
                        <span className={cn("pill", isWinner(placement) && "pill--captain")}>
                          <Icon aria-hidden="true" />
                          {placement}
                        </span>
                      )}
                      <strong>{localize(award.title, language)}</strong>
                      <span className="award__event">
                        {localize(award.event, language)}
                        {award.year && ` · ${award.year}`}
                      </span>
                    </span>
                  </button>
                  {editMode && <CardActions labels={text.edit} onEdit={() => onEdit(award)} onRemove={() => onRemove(award.id)} />}
                </article>
              </Reveal>
            );
          })}
          {Array.from({ length: slots }, (_, slot) => (
            <Reveal as="li" key={`award-slot-${slot}`} delay={((awards.length + slot) % 3) * 0.07} className="awards__slot">
              <div className="award award--empty" aria-hidden="true">
                <span className="award__image">
                  <Medal />
                </span>
                <span className="award__body">
                  <Placeholder widths={[30, 75, 50]} />
                </span>
              </div>
            </Reveal>
          ))}
          {editMode && (
            <li>
              <AddCard label={text.edit.addAward} onClick={onAdd} className="add-card--award" />
            </li>
          )}
        </ul>

        <LiveStats text={text} language={language} />
      </Container>
    </section>
  );
}

/* ───────────────────────────── Ticker ───────────────────────────── */

const tickerItems = [
  "TOLQYN",
  `FTC TEAM #${team.number}`,
  "ONE WAVE. ONE GOAL.",
  "BIOBUZZ 2026–27",
  "ASTANA, KZ",
  "DESIGN · BUILD · CODE",
];

/** A slightly tilted band with the team name, number and season, flowing like a current. */
export function Ticker() {
  const row = (
    <ul>
      {tickerItems.map((item) => (
        <li key={item}>
          <span>{item}</span>
          <Squiggle />
        </li>
      ))}
    </ul>
  );
  return (
    <div aria-hidden="true" className="ticker">
      <div className="ticker__band">
        <div className="ticker__track">
          {row}
          {row}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────── 04 · Outreach ───────────────────────────── */

const activityIcons: LucideIcon[] = [Users, Lightbulb, HeartHandshake];

function RippleMap() {
  return (
    <div className="ripple-map" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((ring) => (
        <span key={ring} className="ripple ripple--map" style={{ animationDelay: `${ring * 1.4}s` }} />
      ))}
      <svg viewBox="-100 -100 200 200" className="ripple-map__rings">
        <circle r="38" />
        <circle r="62" />
        <circle r="86" />
        {[
          [38, -40],
          [62, 25],
          [62, 160],
          [86, -110],
          [86, 70],
          [38, 200],
        ].map(([r, angle]) => (
          <circle
            key={`${r}-${angle}`}
            className="ripple-map__drop"
            r="3"
            cx={Math.cos((angle * Math.PI) / 180) * r}
            cy={Math.sin((angle * Math.PI) / 180) * r}
          />
        ))}
      </svg>
      <div className="ripple-map__whale float-y">
        <TolqynMark />
      </div>
    </div>
  );
}

/** One activity card body; without an activity it keeps the place with faint lines. */
function Activity({ item, index, language }: { item: OutreachItem | undefined; index: number; language: Language }) {
  const Icon = activityIcons[index % activityIcons.length];
  return (
    <>
      <div className="impact-card__head">
        {item && localize(item.tag, language) ? <span className="pill">{localize(item.tag, language)}</span> : <span />}
        <span className="impact-card__icon">
          <Icon aria-hidden="true" />
        </span>
      </div>
      <div className="impact-card__body">
        {item ? (
          <>
            <h3>{localize(item.title, language)}</h3>
            {localize(item.text, language) && <p>{localize(item.text, language)}</p>}
            {item.points.length > 0 && (
              <ul>
                {item.points.map((point, pointIndex) => (
                  <li key={pointIndex}>
                    <Squiggle />
                    {localize(point, language)}
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <Placeholder widths={[55, 90, 80, 40]} />
        )}
      </div>
    </>
  );
}

export function OutreachSection({
  text,
  language,
  items,
  editMode,
  onAdd,
  onEdit,
  onRemove,
}: {
  text: Content;
  language: Language;
  items: OutreachItem[];
  editMode: boolean;
  onAdd: () => void;
  onEdit: (item: OutreachItem) => void;
  onRemove: (id: string) => void;
}) {
  const actions = (item: OutreachItem | undefined) =>
    editMode && item ? <CardActions labels={text.edit} onEdit={() => onEdit(item)} onRemove={() => onRemove(item.id)} /> : null;

  return (
    <section id="outreach" className="section section--ink">
      <Container>
        <Reveal>
          <Heading index="04" label={text.outreachLabel} title={text.outreachTitle} text={text.outreachText} />
        </Reveal>

        <ul className="impact">
          <Reveal as="li" className="impact__featured">
            <article className={cn("impact-card impact-card--featured", !items[0] && "is-empty")}>
              <div className="impact-card__map">
                <RippleMap />
              </div>
              <div className="impact-card__content">
                <Activity item={items[0]} index={0} language={language} />
              </div>
              {actions(items[0])}
            </article>
          </Reveal>
          {[1, 2].map((slot) => (
            <Reveal as="li" key={`slot-${slot}`} delay={slot * 0.08}>
              <article className={cn("impact-card", !items[slot] && "is-empty")}>
                <Activity item={items[slot]} index={slot} language={language} />
                {actions(items[slot])}
              </article>
            </Reveal>
          ))}
          {items.slice(3).map((item, extra) => (
            <Reveal as="li" key={item.id} delay={(extra % 3) * 0.08}>
              <article className="impact-card">
                <Activity item={item} index={extra + 3} language={language} />
                {actions(item)}
              </article>
            </Reveal>
          ))}
          {editMode && (
            <li>
              <AddCard label={text.edit.addActivity} onClick={onAdd} className="add-card--impact" />
            </li>
          )}
        </ul>

        <EventsCalendar text={text} language={language} />
        <Glossary text={text} language={language} />
        <HelpForm text={text} />
      </Container>
    </section>
  );
}
