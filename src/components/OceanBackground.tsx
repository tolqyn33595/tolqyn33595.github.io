import { useEffect } from "react";

const TOP = [12, 42, 85]; // #0c2a55: calm blue under the first screen
const BOTTOM = [7, 26, 56]; // #071a38: a deeper blue at the bottom, never black

/**
 * Fixed blue background behind the see-through sections. It gets slightly deeper
 * as you scroll down, and sunlight from the surface fades out.
 */
export function OceanBackground() {
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const depth = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      const mix = Math.pow(depth, 0.85);
      const color = TOP.map((channel, i) => Math.round(channel + (BOTTOM[i] - channel) * mix));
      const root = document.documentElement.style;
      root.setProperty("--depth", depth.toFixed(4));
      root.setProperty("--ocean", `rgb(${color.join(" ")})`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div className="ocean" aria-hidden="true">
      <div className="ocean__light" />
    </div>
  );
}
