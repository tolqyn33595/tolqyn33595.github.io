# TOLQYN FTC 33595

Multilingual website for FIRST Tech Challenge team TOLQYN from Astana, Kazakhstan. Languages are ordered EN, KZ, RU. "Tolqyn" means "wave", so the visual identity is underwater: deep navy, aqua gradients, ripples around the whale logo and animated waves.

## Run locally

```sh
npm install
npm run dev
```

Run `npm run build` for a production build and `npm run lint` for Oxlint.

## Where things live

- Texts in all three languages: `src/content.ts` (team number, captain contact and the portfolio switch are at the top).
- Team members and awards: `src/data/site.json`. Robot subsystems: `src/data/robot.ts`.
- Sections: `src/components/` (`Navbar`, `Hero`, `Sections`, `Portfolio` + `Flipbook`, `Footer`, `RobotViewer`, `Editor`). Styles: `src/index.css`.

## Editing team members and awards (no code needed)

1. Open the private edit link: the site address followed by `?edit=<team key>`. The key is kept by the team captain (only its SHA-256 hash is in the code, `src/lib.ts`); a plain `?edit` does nothing. Even with the link, edits stay in that browser until they are published.
2. Every member and award card gets ✏️ (edit) and 🗑 (delete) buttons, including the captain. "Add member" / "Add award" cards appear at the end. Photos are uploaded straight from the phone or computer and resized automatically.
3. Changes are saved in that browser only. To publish them for everyone, press **Download data** in the bar at the bottom and replace `src/data/site.json` with the downloaded `site.json`, then rebuild/redeploy.
4. **Reset** discards the browser draft and returns to the published data. **Exit** leaves edit mode. Visitors never see the edit buttons.

## Team assets

- Logo: `public/images/tolqyn-logo.png` is the original whale logo (`WhatsApp Image 2026-11-02 at 16.44.38.jpeg`) with only the white background removed. It is never redrawn, cropped or recoloured and is always shown at its own 759 × 888 aspect ratio.
- Robot: export the robot from Onshape as GLB, place it at `public/models/tolqyn-robot.glb` and set `robotModelUrl` in `src/content.ts`. The robot then replaces the whale on the first screen (slowly turning) and appears in the Robot section viewer (3D / Front / Side / Top, + zooms in, − zooms out). Until then the first screen shows the whale and the viewer frame plays the CAD screen recording (`public/videos/tolqyn-robot.mp4`, set as `robotVideo` in `src/content.ts`).
- Robot specs: add confirmed `[label, value]` pairs to `specs` in `src/data/robot.ts`.
- Portfolio: put the approved PDF in `public/documents/` and set `portfolioUrl` in `src/content.ts`. The flipbook then shows the real pages (rendered with pdf.js, loaded only when a PDF is set) and a download button. Until then it shows a designed cover and empty pages.
- Add only confirmed awards, outreach results, specifications and team biographies.

Social links: Instagram, Telegram and TikTok. Sponsor contact opens WhatsApp for captain Akniyet Tulkibay at +7 771 846 2689.

## Third-party artwork and libraries

- `public/images/wave.svg` (scroll-progress wave): Noto Emoji U+1F30A, © Google Inc., Apache License 2.0 — https://github.com/googlefonts/noto-emoji
- Social icons in `src/components/SocialIcon.tsx`: Simple Icons, CC0 1.0 — https://simpleicons.org
- PDF rendering: pdf.js (`pdfjs-dist`), Apache License 2.0.
- Fonts (Google Fonts, SIL OFL): Unbounded, Manrope and JetBrains Mono — all include Kazakh Cyrillic.
