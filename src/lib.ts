import type { CSSProperties } from "react";

export const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");
export const pad = (n: number) => String(n).padStart(2, "0");

/** CSS custom property for staggered entrance animations. */
export const delay = (seconds: number, extra?: Record<string, string>) =>
  ({ "--delay": `${seconds}s`, ...extra }) as CSSProperties;

/** Shrinks an uploaded photo so it fits comfortably in browser storage and the data file. */
export function compressImage(file: File, maxSide: number): Promise<string> {
  return new Promise((resolve) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/webp", 0.8));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      resolve("");
    };
    image.src = url;
  });
}

/** SHA-256 of the team's private edit key. The key itself is not stored in the site code. */
const EDIT_KEY_HASH = "4fa371fe480d46bd7a9550504b95e934c8c1c6816bacb0b028c7d626054843cf";

/** True when the page was opened with the private edit link (?edit=<key>). */
export async function hasEditKey() {
  const key = new URLSearchParams(window.location.search).get("edit");
  if (!key || !window.crypto?.subtle) return false;
  const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return hex === EDIT_KEY_HASH;
}

/** Fired when the whale on the first screen is tapped (part of the easter egg). */
export const WHALE_CLICK_EVENT = "tolqyn:whale-click";

const KAZAKH_MONTHS = ["қаң.", "ақп.", "нау.", "сәу.", "мам.", "мау.", "шіл.", "там.", "қыр.", "қаз.", "қар.", "жел."];
const DATE_LOCALES = { en: "en-GB", kk: "kk-KZ", ru: "ru-RU" } as const;

/** "24 Sept 2026" style date for an ISO day; Kazakh month names are spelled out because browsers often lack them. */
export function formatDay(iso: string, language: "en" | "kk" | "ru") {
  if (!iso) return "";
  const value = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (language === "kk") return `${value.getUTCDate()} ${KAZAKH_MONTHS[value.getUTCMonth()]} ${value.getUTCFullYear()}`;
  return new Intl.DateTimeFormat(DATE_LOCALES[language], { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(value);
}

/** FTC seasons start in September and are named by their first year (2026 = 2026–27). */
export function currentFtcSeason(now = new Date()) {
  return now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
}
