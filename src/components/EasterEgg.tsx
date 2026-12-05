import { useCallback, useEffect, useRef, useState } from "react";
import type { Content } from "../content";
import { WHALE_CLICK_EVENT } from "../lib";
import { TolqynMark, Waves } from "./ui";

const SECRET = "33595";
const WHALE_CLICKS = 5;

/**
 * Secret: typing 33595 anywhere (or tapping the whale on the first screen five times)
 * floods the screen with a big wave and the whale jumps over it.
 */
export function EasterEgg({ text }: { text: Content }) {
  const [run, setRun] = useState(0);
  const [active, setActive] = useState(false);
  const typed = useRef("");
  const clicks = useRef<number[]>([]);

  const busy = useRef(false);

  const trigger = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setRun((value) => value + 1);
    setActive(true);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("input, textarea, select, [contenteditable='true']")) return;
      if (!/^\d$/.test(event.key)) return;
      typed.current = (typed.current + event.key).slice(-SECRET.length);
      if (typed.current === SECRET) {
        typed.current = "";
        trigger();
      }
    };
    const onWhale = () => {
      const now = Date.now();
      clicks.current = [...clicks.current.filter((time) => now - time < 3000), now];
      if (clicks.current.length >= WHALE_CLICKS) {
        clicks.current = [];
        trigger();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(WHALE_CLICK_EVENT, onWhale);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(WHALE_CLICK_EVENT, onWhale);
    };
  }, [trigger]);

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => {
      busy.current = false;
      setActive(false);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [active, run]);

  if (!active) return null;
  return (
    <div key={run} className="surge">
      <div className="surge__water" aria-hidden="true">
        <Waves className="surge__waves" />
        <div className="surge__body" />
      </div>
      <div className="surge__whale" aria-hidden="true">
        <TolqynMark />
      </div>
      <p className="surge__toast" role="status">
        {text.secretFound}
      </p>
    </div>
  );
}
