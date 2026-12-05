import { useEffect, useRef } from "react";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Spark = { x: number; y: number; vx: number; vy: number; born: number; r: number };

/** A glowing plankton trail that follows the mouse (desktop only). */
export function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || reducedMotion()) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const LIFE = 750;
    let sparks: Spark[] = [];
    let frame = 0;
    let lastX = -1;
    let lastY = -1;

    const resize = () => {
      canvas.width = Math.round(window.innerWidth * ratio);
      canvas.height = Math.round(window.innerHeight * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const loop = (now: number) => {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      sparks = sparks.filter((spark) => now - spark.born < LIFE);
      for (const spark of sparks) {
        const life = 1 - (now - spark.born) / LIFE;
        spark.x += spark.vx;
        spark.y += spark.vy;
        const radius = spark.r * (0.5 + life);
        const halo = context.createRadialGradient(spark.x, spark.y, 0, spark.x, spark.y, radius * 4);
        halo.addColorStop(0, `rgba(190, 248, 255, ${0.85 * life})`);
        halo.addColorStop(0.4, `rgba(63, 224, 255, ${0.35 * life})`);
        halo.addColorStop(1, "rgba(63, 224, 255, 0)");
        context.fillStyle = halo;
        context.beginPath();
        context.arc(spark.x, spark.y, radius * 4, 0, Math.PI * 2);
        context.fill();
      }
      frame = sparks.length ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const distance = lastX < 0 ? 99 : Math.hypot(event.clientX - lastX, event.clientY - lastY);
      if (distance < 7) return;
      lastX = event.clientX;
      lastY = event.clientY;
      sparks.push({
        x: event.clientX + (Math.random() - 0.5) * 6,
        y: event.clientY + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -0.15 - Math.random() * 0.35,
        born: performance.now(),
        r: 1.2 + Math.random() * 1.6,
      });
      if (sparks.length > 80) sparks.shift();
      if (!frame) frame = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="cursor-trail" aria-hidden="true" />;
}
