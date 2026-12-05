import { lazy, Suspense, useCallback, useState } from "react";
import { ArrowDown, BookOpen, Bot, Calendar, MapPin, Waves as WavesIcon } from "lucide-react";
import { team, type Content } from "../content";
import { cn, delay, WHALE_CLICK_EVENT } from "../lib";
import { ButtonLink, Squiggle, StatusDot, TolqynMark, Waves } from "./ui";

// three.js is only downloaded for the first screen once a robot model is configured.
const HeroRobot = lazy(() => import("./HeroRobot"));

const WORDMARK = "TOLQYN";

// Deterministic bubbles: [left %, size px, duration s, delay s]
const bubbles = [
  [6, 6, 14, 0],
  [14, 10, 18, 4],
  [22, 4, 12, 7],
  [31, 8, 16, 2],
  [40, 5, 13, 9],
  [52, 9, 19, 5],
  [60, 4, 11, 1],
  [68, 7, 15, 8],
  [76, 11, 20, 3],
  [84, 5, 12, 6],
  [91, 8, 17, 10],
  [97, 4, 14, 2],
];

export function Hero({ text }: { text: Content }) {
  const factIcons = [MapPin, Calendar, WavesIcon];
  const robotUrl = team.robotModelUrl;
  const [robotReady, setRobotReady] = useState(false);
  const markRobotReady = useCallback(() => setRobotReady(true), []);

  return (
    <section id="top" className="hero">
      <div aria-hidden="true" className="hero__sea">
        <div className="hero__glow" />
        <div className="hero__rays" />
        {bubbles.map(([left, size, duration, wait], index) => (
          <span
            key={index}
            className="bubble"
            style={{ left: `${left}%`, width: size, height: size, animationDuration: `${duration}s`, animationDelay: `${wait}s` }}
          />
        ))}
      </div>

      <div className="container hero__inner">
        <div
          style={delay(0.05)}
          className={cn("enter-pop hero__emblem", robotUrl && "hero__emblem--robot", robotReady && "is-ready")}
          aria-hidden="true"
          onClick={() => window.dispatchEvent(new Event(WHALE_CLICK_EVENT))}
        >
          {[0, 1, 2, 3].map((ring) => (
            <span key={ring} className="ripple" style={{ animationDelay: `${ring * 1.6}s` }} />
          ))}
          <div className="float-y hero__whale">
            <TolqynMark />
          </div>
          {robotUrl && (
            <Suspense fallback={null}>
              <HeroRobot modelUrl={robotUrl} onReady={markRobotReady} />
            </Suspense>
          )}
        </div>

        <p style={delay(0.2)} className="enter-rise hero__eyebrow">
          <StatusDot />
          {text.eyebrow}
        </p>

        <h1 className="hero__title">
          <span className="sr-only">{text.heroSr}</span>
          <span aria-hidden="true" className="hero__wordmark">
            {WORDMARK.split("").map((letter, index) => (
              <span key={index} className="wave-letter" style={{ "--i": index } as React.CSSProperties}>
                {letter}
              </span>
            ))}
          </span>
        </h1>

        <p aria-hidden="true" style={delay(0.55)} className="enter-rise hero__lead">
          <Squiggle />
          <span className="hero__lead-text">{text.lead}</span>
          <Squiggle />
        </p>

        <p style={delay(0.65)} className="enter-rise hero__description">
          {text.hero}
        </p>

        <div style={delay(0.75)} className="enter-rise hero__actions">
          <ButtonLink href="#robot">
            <Bot aria-hidden="true" />
            {text.seeRobot}
          </ButtonLink>
          <ButtonLink href="#portfolio" variant="glass">
            <BookOpen aria-hidden="true" />
            {text.portfolio}
          </ButtonLink>
        </div>

        <ul style={delay(0.85)} className="enter-rise hero__facts">
          {text.facts.map((fact, index) => {
            const Icon = factIcons[index];
            return (
              <li key={fact}>
                <Icon aria-hidden="true" />
                {fact}
              </li>
            );
          })}
          <li>
            <span className="hero__fact-number">#{team.number}</span>
          </li>
        </ul>

        <a href="#team" style={delay(0.95)} className="enter-rise hero__scroll" aria-label="Scroll to team">
          <ArrowDown aria-hidden="true" />
        </a>
      </div>

      <Waves className="hero__waves" />
    </section>
  );
}
