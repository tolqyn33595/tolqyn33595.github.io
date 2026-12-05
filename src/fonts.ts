/** Text that pulls in every subset the first screen needs: Latin, Russian and Kazakh letters. */
const SAMPLE = "TOLQYN Team #33595 Команда Қазақстан ӘҒҚҢӨҰҮҺІ";

const FACES = ["800 1em Unbounded", "700 1em Unbounded", "600 1em Unbounded", "400 1em Manrope", "600 1em Manrope", "700 1em Manrope", "800 1em Manrope"];

/**
 * Removes `fonts-pending` from <html> once the brand fonts are ready (or after `timeoutMs`),
 * so the first screen appears with its real letters instead of jumping from a fallback font.
 */
export function revealWhenFontsReady(timeoutMs = 1800) {
  const root = document.documentElement;
  let done = false;
  const reveal = () => {
    if (done) return;
    done = true;
    root.classList.remove("fonts-pending");
  };
  window.setTimeout(reveal, timeoutMs);
  if (!("fonts" in document)) return reveal();

  const link = document.getElementById("brand-fonts") as HTMLLinkElement | null;
  const stylesheet = new Promise<void>((resolve) => {
    if (!link || link.sheet) return resolve();
    link.addEventListener("load", () => resolve(), { once: true });
    link.addEventListener("error", () => resolve(), { once: true });
  });

  stylesheet
    .then(() => Promise.all(FACES.map((face) => document.fonts.load(face, SAMPLE))))
    .then(reveal, reveal);
}
