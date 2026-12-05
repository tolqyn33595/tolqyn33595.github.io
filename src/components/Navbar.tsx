import { useCallback, useEffect, useRef, useState } from "react";
import { HandHeart, Menu, X } from "lucide-react";
import { asset } from "../asset";
import { allTargets, languageLabel, languages, navTargets, socials, team, type Content, type Language } from "../content";
import { cn, pad } from "../lib";
import { SocialIcon } from "./SocialIcon";
import { TolqynMark, Waves } from "./ui";

function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return scrolled;
}

/** Tracks which page section currently crosses the middle of the viewport. */
function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting);
        setActive(ids.find((id) => visible.get(id)) ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of ids) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

/** Writes the eased page scroll progress (0–1) into a CSS variable on the given element. */
function useScrollProgress(target: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    let current = 0;
    let goal = 0;
    let frame = 0;
    const step = () => {
      current += (goal - current) * 0.16;
      if (Math.abs(goal - current) < 0.0005) current = goal;
      target.current?.style.setProperty("--progress", current.toFixed(4));
      frame = current === goal ? 0 : requestAnimationFrame(step);
    };
    const measure = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      goal = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      if (!frame) frame = requestAnimationFrame(step);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [target]);
}

type NavbarProps = { text: Content; language: Language; onLanguage: (language: Language) => void };

export function Navbar({ text, language, onLanguage }: NavbarProps) {
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);
  const active = useActiveSection(allTargets);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  useScrollProgress(headerRef);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  return (
    <>
      <header ref={headerRef} className={cn("nav", scrolled && "is-scrolled")}>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div className="nav__bar">
          <a href="#top" className="nav__brand" aria-label={`TOLQYN, FTC team ${team.number}, back to top`}>
            <TolqynMark className="nav__mark" />
            <span className="nav__name">TOLQYN</span>
            <span className="nav__number">#{team.number}</span>
          </a>

          <nav aria-label="Primary" className="nav__links">
            <ul>
              {navTargets.map((target, index) => (
                <li key={target}>
                  <a
                    href={`#${target}`}
                    aria-current={active === target ? "location" : undefined}
                    className={cn(active === target && "is-active")}
                  >
                    {text.nav[index]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav__actions">
            <a
              href="#sponsors"
              className={cn("nav__sponsor", active === "sponsors" && "is-active")}
              title={text.sponsorUs}
            >
              <HandHeart aria-hidden="true" />
              <span className="nav__sponsor-label">{text.sponsorUs}</span>
            </a>
            <div className="lang" role="group" aria-label={text.chooseLanguage}>
              {languages.map((code) => (
                <button
                  key={code}
                  type="button"
                  lang={code}
                  className={cn(language === code && "is-active")}
                  aria-pressed={language === code}
                  onClick={() => onLanguage(code)}
                >
                  {languageLabel(code)}
                </button>
              ))}
            </div>
            <button
              ref={toggleRef}
              type="button"
              className="nav__toggle"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? text.closeMenu : text.openMenu}
            >
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Water line under the bar: fills as you scroll, with a wave riding its front. */}
        <div aria-hidden="true" className="waterline">
          <span className="waterline__fill" />
          <span className="waterline__rider">
            <span className="waterline__foam" />
            <img src={asset("images/wave.svg")} alt="" width={128} height={128} />
          </span>
        </div>
      </header>

      {open && <MobileMenu text={text} active={active} onClose={close} />}
    </>
  );
}

function MobileMenu({ text, active, onClose }: { text: Content; active: string | null; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>("a[href], button");
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const onResize = () => window.innerWidth >= 1180 && onClose();
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [onClose]);

  return (
    <div ref={panelRef} id="mobile-menu" role="dialog" aria-modal="true" aria-label="Site navigation" className="menu">
      <div className="menu__head">
        <span className="menu__brand">
          <TolqynMark className="nav__mark" />
          TOLQYN
        </span>
        <button type="button" onClick={onClose} aria-label={text.closeMenu} className="round-button">
          <X aria-hidden="true" />
        </button>
      </div>
      <nav aria-label="Mobile" className="menu__nav">
        <ul>
          {allTargets.map((target, index) => (
            <li key={target} style={{ "--i": index } as React.CSSProperties}>
              <a
                href={`#${target}`}
                onClick={onClose}
                aria-current={active === target ? "location" : undefined}
                className={cn(active === target && "is-active")}
              >
                <span>{pad(index + 1)}</span>
                {text.nav[index]}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a href="#sponsors" onClick={onClose} className="menu__sponsor">
        <HandHeart aria-hidden="true" />
        {text.sponsorUs}
      </a>
      <ul className="menu__socials">
        {socials.map((social) => (
          <li key={social.id}>
            <a href={social.href} target="_blank" rel="noreferrer" aria-label={social.label} className="round-button">
              <SocialIcon id={social.id} />
            </a>
          </li>
        ))}
      </ul>
      <Waves className="menu__waves" />
    </div>
  );
}
