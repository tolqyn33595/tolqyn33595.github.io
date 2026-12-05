import { createElement, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import type { AccentTitle } from "../content";
import { asset } from "../asset";
import { cn } from "../lib";

/**
 * The original TOLQYN whale logo. The PNG is the supplied artwork with only its white
 * background removed; width and height lock the aspect ratio so it never stretches.
 */
export function TolqynMark({ className }: { className?: string }) {
  return (
    <img
      className={cn("tolqyn-mark", className)}
      src={asset("images/tolqyn-logo.png")}
      width={759}
      height={888}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("container", className)}>{children}</div>;
}

export function Accent({ title }: { title: AccentTitle }) {
  return (
    <>
      {title[0]}
      <span className="accent-text">{title[1]}</span>
      {title[2]}
    </>
  );
}

/** Small wavy line used as a divider mark. */
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 10" aria-hidden="true" className={cn("squiggle", className)}>
      <path d="M1 5 Q 7 0 13 5 T 25 5 T 37 5 T 47 5" />
    </svg>
  );
}

/** Section heading: numbered pill label, sentence-case title with a gradient accent word. */
export function Heading({
  index,
  label,
  title,
  text,
  className,
}: {
  index: string;
  label: string;
  title: AccentTitle;
  text?: string;
  className?: string;
}) {
  return (
    <div className={cn("heading", className)}>
      <p className="heading__label">
        <span className="heading__index">{index}</span>
        {label}
        <Squiggle />
      </p>
      <h2>
        <Accent title={title} />
      </h2>
      {text && <p className="heading__text">{text}</p>}
    </div>
  );
}

/** Pulsing status dot. */
export function StatusDot() {
  return (
    <span aria-hidden="true" className="status-dot">
      <span />
      <span />
    </span>
  );
}

/** Fades and lifts its children into view the first time they scroll on screen. */
export function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li";
}) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  return createElement(
    as,
    {
      ref: setElement,
      className: cn("reveal", shown && "is-shown", className),
      style: { "--reveal-delay": `${delay}s` } as CSSProperties,
    },
    children,
  );
}

type ButtonLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: "primary" | "glass";
};

/** Rounded button; on hover a rotating "liquid" surface rises through it. */
export function ButtonLink({ variant = "primary", className, children, ...props }: ButtonLinkProps) {
  return (
    <a className={cn("btn", `btn--${variant}`, className)} {...props}>
      <span aria-hidden="true" className="btn__liquid" />
      <span className="btn__content">{children}</span>
    </a>
  );
}

/** Thin bars that keep the place of content that is not published yet. */
export function Placeholder({ widths, className }: { widths: number[]; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("placeholder-lines", className)}>
      {widths.map((width, index) => (
        <span key={index} style={{ width: `${width}%` }} />
      ))}
    </span>
  );
}

/** Seamless sine wave path, two periods wider than the 1440-wide viewBox so it can loop. */
function wavePath(base: number, amplitude: number) {
  let d = `M0 ${base} Q180 ${base - amplitude} 360 ${base}`;
  for (let x = 720; x <= 2880; x += 360) d += ` T${x} ${base}`;
  return `${d} V160 H0 Z`;
}

const waveLayers = [
  { base: 70, amplitude: 22, className: "waves__layer waves__layer--back" },
  { base: 92, amplitude: 16, className: "waves__layer waves__layer--mid" },
  { base: 112, amplitude: 12, className: "waves__layer waves__layer--front" },
];

/** Three animated wave layers; the front one is filled with `--wave-fill` so it melts into the next section. */
export function Waves({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("waves", className)}>
      {waveLayers.map((layer) => (
        <svg key={layer.className} viewBox="0 0 2880 160" preserveAspectRatio="none" className={layer.className}>
          <path d={wavePath(layer.base, layer.amplitude)} />
        </svg>
      ))}
    </div>
  );
}
