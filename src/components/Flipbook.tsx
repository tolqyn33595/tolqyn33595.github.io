import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Expand, Hand } from "lucide-react";
import { cn } from "../lib";
import { Placeholder, TolqynMark } from "./ui";

type Page = { key: string; kind: "cover" | "blank" | "back" | "image"; index: number; src?: string };
type Labels = { prev: string; next: string; fullscreen: string; download: string; hint: string; coverTitle: string };

const PORTFOLIO_RATIO = 989 / 1280;
const TURN_MS = 750;

// Shown until the team publishes the real PDF: a designed cover, empty pages and a back cover,
// 15 pages in total like the team's portfolio. With a real PDF the page count comes from the file.
const DEMO_PAGE_COUNT = 15;
const demoPages: Page[] = [
  { key: "cover", kind: "cover", index: 0 },
  ...Array.from({ length: DEMO_PAGE_COUNT - 2 }, (_, i) => ({ key: `blank-${i}`, kind: "blank" as const, index: i + 1 })),
  { key: "back", kind: "back", index: DEMO_PAGE_COUNT - 1 },
];

/* ───────────── PDF rendering (pdf.js is only downloaded when a PDF is set) ───────────── */

/* ───────────── Page faces ───────────── */

function PageFace({
  page,
  labels,
  teamNumber,
}: {
  page: Page | undefined;
  labels: Labels;
  teamNumber: string;
}) {
  if (!page) return <div className="paper paper--none" />;
  if (page.kind === "image" && page.src) {
    return <PortfolioImage page={page} label={`${labels.coverTitle}, ${page.index + 1}`} />;
  }
  if (page.kind === "cover") {
    return (
      <div className="paper paper--cover">
        <div className="paper__cover-glow" />
        <TolqynMark className="paper__cover-mark" />
        <p className="paper__cover-name">TOLQYN</p>
        <p className="paper__cover-title">{labels.coverTitle}</p>
        <p className="paper__cover-team">FTC #{teamNumber} · 2026–27</p>
        <svg viewBox="0 0 400 80" preserveAspectRatio="none" className="paper__cover-waves" aria-hidden="true">
          <path d="M0 40 Q50 20 100 40 T200 40 T300 40 T400 40 V80 H0Z" />
          <path d="M0 55 Q50 38 100 55 T200 55 T300 55 T400 55 V80 H0Z" />
        </svg>
      </div>
    );
  }
  if (page.kind === "back") {
    return (
      <div className="paper paper--back">
        <TolqynMark className="paper__back-mark" />
        <p>One wave. One goal.</p>
      </div>
    );
  }
  const layout = page.index % 3;
  return (
    <div className={cn("paper paper--blank", `paper--layout-${layout}`)}>
      <span className="paper__bar" />
      {layout !== 1 && <span className="paper__image" />}
      <Placeholder widths={[92, 86, 95, 70]} />
      {layout === 1 && (
        <span className="paper__columns">
          <Placeholder widths={[90, 80, 95, 60, 85]} />
          <Placeholder widths={[85, 95, 70, 90, 50]} />
        </span>
      )}
      {layout === 2 && <Placeholder widths={[88, 64]} />}
      <span className="paper__number">{page.index + 1}</span>
    </div>
  );
}

/** A failed image must never leave an unexplained white page in an in-app browser. */
function PortfolioImage({ page, label }: { page: Page & { src?: string }; label: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn("paper paper--pdf", failed && "paper--pdf-error")}>
      {failed ? (
        <div className="paper__error" role="status">
          <span>{page.index + 1}</span>
          <p>{label}</p>
        </div>
      ) : (
        <img src={page.src} alt={label} draggable={false} onError={() => setFailed(true)} />
      )}
    </div>
  );
}

/* ───────────── Book ───────────── */

type Turn = { dir: "next" | "prev" } | null;

const toSpread = (page: number) => Math.floor((page + 1) / 2);
const fromSpread = (spread: number) => (spread === 0 ? 0 : spread * 2 - 1);

export function Flipbook({
  pdfUrl,
  pageUrls,
  labels,
  teamNumber,
}: {
  pdfUrl: string | null;
  pageUrls: string[];
  labels: Labels;
  teamNumber: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const turnDone = useRef(true);
  const [stage, setStage] = useState({ width: 0, maxHeight: 600 });
  const [page, setPage] = useState(0);
  const [turn, setTurn] = useState<Turn>(null);

  useEffect(() => {
    pageUrls.forEach((src) => {
      const image = new Image();
      image.src = src;
    });
  }, [pageUrls]);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const measure = () => {
      const full = document.fullscreenElement === rootRef.current;
      setStage({
        width: element.clientWidth,
        maxHeight: full ? window.innerHeight * 0.8 : Math.min(window.innerHeight * 0.64, 640),
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    document.addEventListener("fullscreenchange", measure);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      document.removeEventListener("fullscreenchange", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const pages = pageUrls.length
    ? pageUrls.map((src, index): Page => ({ key: `image-${index}`, kind: "image", index, src }))
    : demoPages;
  const total = pages.length;
  const spreadMode = stage.width >= 720;
  const pageWidth = Math.max(
    120,
    Math.floor(
      spreadMode
        ? Math.min(stage.width / 2, stage.maxHeight * PORTFOLIO_RATIO)
        : Math.min(stage.width, stage.maxHeight * PORTFOLIO_RATIO),
    ),
  );
  const pageHeight = Math.round(pageWidth / PORTFOLIO_RATIO);

  const spread = toSpread(page);
  const canNext = spreadMode ? spread * 2 + 1 < total : page < total - 1;
  const canPrev = spreadMode ? spread > 0 : page > 0;

  const finishTurn = useCallback(() => {
    if (!turn || turnDone.current) return;
    turnDone.current = true;
    const step = turn.dir === "next" ? 1 : -1;
    setPage((value) => (spreadMode ? fromSpread(toSpread(value) + step) : value + step));
    setTurn(null);
  }, [turn, spreadMode]);

  const go = useCallback(
    (dir: "next" | "prev") => {
      if (turn || (dir === "next" ? !canNext : !canPrev)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setPage((value) =>
          spreadMode ? fromSpread(toSpread(value) + (dir === "next" ? 1 : -1)) : value + (dir === "next" ? 1 : -1),
        );
        return;
      }
      turnDone.current = false;
      setTurn({ dir });
    },
    [turn, canNext, canPrev, spreadMode],
  );

  // Safety net in case animationend never fires (e.g. the tab was hidden mid-turn).
  useEffect(() => {
    if (!turn) return;
    const timer = window.setTimeout(finishTurn, TURN_MS + 200);
    return () => window.clearTimeout(timer);
  }, [turn, finishTurn]);

  const face = (index: number) => <PageFace page={pages[index]} labels={labels} teamNumber={teamNumber} />;

  // What sits under the turning leaf, and what the leaf shows on each side.
  let left: number | null = null;
  let right: number;
  let leaf: { front: number; back: number } | null = null;
  let shiftSpread = spread;
  if (spreadMode) {
    left = spread * 2 - 1;
    right = spread * 2;
    if (turn?.dir === "next") {
      right = spread * 2 + 2;
      leaf = { front: spread * 2, back: spread * 2 + 1 };
      shiftSpread = spread + 1;
    } else if (turn?.dir === "prev") {
      left = spread * 2 - 3;
      leaf = { front: spread * 2 - 2, back: spread * 2 - 1 };
      shiftSpread = spread - 1;
    }
  } else {
    right = turn?.dir === "next" ? page + 1 : page;
    if (turn) leaf = { front: turn.dir === "next" ? page : page - 1, back: -1 };
  }

  // A closed book (cover only, or back only) slides to the centre.
  const shift = !spreadMode ? 0 : shiftSpread === 0 ? -0.25 : shiftSpread * 2 >= total ? 0.25 : 0;

  const visible = spreadMode ? [spread * 2 - 1, spread * 2].filter((i) => i >= 0 && i < total) : [page];
  const counter = visible.map((i) => i + 1).join("–");

  const onPointerUp = (event: React.PointerEvent) => {
    const start = pointer.current;
    pointer.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > 40) return go(dx < 0 ? "next" : "prev");
    if (Math.abs(dx) < 8 && Math.abs(event.clientY - start.y) < 8) {
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      go(event.clientX - rect.left > rect.width / 2 ? "next" : "prev");
    }
  };

  return (
    <div
      ref={rootRef}
      className="flipbook"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go("next");
        if (event.key === "ArrowLeft") go("prev");
      }}
    >
      <div ref={stageRef} className="flipbook__stage">
        <div
          className={cn("book", spreadMode ? "book--spread" : "book--single")}
          style={
            {
              "--page-w": `${pageWidth}px`,
              "--page-h": `${pageHeight}px`,
              "--turn-ms": `${TURN_MS}ms`,
              transform: `translateX(${shift * 100}%)`,
            } as React.CSSProperties
          }
          onPointerDown={(event) => {
            pointer.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            pointer.current = null;
          }}
        >
          {spreadMode && left !== null && left >= 0 && left < total && (
            <div className="book__page book__page--left">{face(left)}</div>
          )}
          {right >= 0 && right < total && (
            <div className={cn("book__page", spreadMode ? "book__page--right" : "book__page--solo")}>{face(right)}</div>
          )}
          {leaf && (
            <div
              className={cn("leaf", `leaf--${turn?.dir}`, !spreadMode && "leaf--single")}
              onAnimationEnd={(event) => event.target === event.currentTarget && finishTurn()}
            >
              <div className="leaf__face leaf__face--front">
                {face(leaf.front)}
                <span className="leaf__shade" />
              </div>
              {spreadMode && (
                <div className="leaf__face leaf__face--back">
                  {face(leaf.back)}
                  <span className="leaf__shade" />
                </div>
              )}
            </div>
          )}
          {spreadMode && <span aria-hidden="true" className="book__spine" />}
        </div>
      </div>

      <div className="flipbook__controls">
        <button type="button" className="round-button" onClick={() => go("prev")} disabled={!canPrev} aria-label={labels.prev}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <span className="flipbook__counter" aria-live="polite">
          {counter} / {total}
        </span>
        <button type="button" className="round-button" onClick={() => go("next")} disabled={!canNext} aria-label={labels.next}>
          <ChevronRight aria-hidden="true" />
        </button>
        <span className="flipbook__divider" aria-hidden="true" />
        <button
          type="button"
          className="round-button"
          onClick={() =>
            document.fullscreenElement ? void document.exitFullscreen() : void rootRef.current?.requestFullscreen?.()
          }
          aria-label={labels.fullscreen}
          title={labels.fullscreen}
        >
          <Expand aria-hidden="true" />
        </button>
        {pdfUrl && (
          <a className="round-button" href={pdfUrl} download aria-label={labels.download} title={labels.download}>
            <Download aria-hidden="true" />
          </a>
        )}
      </div>
      <p className="flipbook__hint">
        <Hand aria-hidden="true" />
        {labels.hint}
      </p>
    </div>
  );
}
