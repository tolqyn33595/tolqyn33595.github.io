import { useState, type MouseEvent } from "react";
import { Check, FileDown, LoaderCircle } from "lucide-react";
import { team, type Content } from "../content";
import { Flipbook } from "./Flipbook";
import { ButtonLink, Container, Heading, Reveal } from "./ui";

export function PortfolioSection({ text }: { text: Content }) {
  const [downloadState, setDownloadState] = useState<"idle" | "loading" | "done">("idle");

  const downloadPortfolio = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (!team.portfolioUrl || downloadState === "loading") return;
    event.preventDefault();
    setDownloadState("loading");

    try {
      const response = await fetch(team.portfolioUrl);
      if (!response.ok) throw new Error(`Portfolio download failed: ${response.status}`);
      const blobUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `TOLQYN-${team.number}-Portfolio.pdf`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);
      setDownloadState("done");
      window.setTimeout(() => setDownloadState("idle"), 2_000);
    } catch {
      // Some embedded browsers block Blob downloads. Opening the real file is the last fallback.
      window.open(team.portfolioUrl, "_blank", "noopener,noreferrer");
      setDownloadState("idle");
    }
  };

  const download = (
    <>
      {downloadState === "loading" ? (
        <LoaderCircle className="portfolio-download__spinner" aria-hidden="true" />
      ) : downloadState === "done" ? (
        <Check aria-hidden="true" />
      ) : (
        <FileDown aria-hidden="true" />
      )}
      {text.downloadPortfolio}
      <span className="pdf-chip">PDF</span>
    </>
  );

  return (
    <section id="portfolio" className="section section--ink section--portfolio">
      <Container>
        <Reveal>
          <Heading index="05" label={text.portfolioLabel} title={text.portfolioTitle} className="heading--center" />
        </Reveal>
        <Reveal delay={0.08}>
          <Flipbook
            pdfUrl={team.portfolioUrl}
            pageUrls={team.portfolioPages}
            teamNumber={team.number}
            labels={{
              prev: text.prevPage,
              next: text.nextPage,
              fullscreen: text.fullscreen,
              download: text.downloadPdf,
              hint: text.turnHint,
              coverTitle: text.coverTitle,
            }}
          />
          <div className="portfolio-download">
            {team.portfolioUrl ? (
              <ButtonLink
                href={team.portfolioUrl}
                download={`TOLQYN-${team.number}-Portfolio.pdf`}
                onClick={downloadPortfolio}
                aria-busy={downloadState === "loading"}
              >
                {download}
              </ButtonLink>
            ) : (
              // Becomes a real download link as soon as `portfolioUrl` is set in src/content.ts.
              <span className="btn btn--primary is-disabled" aria-disabled="true">
                <span className="btn__content">{download}</span>
              </span>
            )}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
