import { FileDown } from "lucide-react";
import { team, type Content } from "../content";
import { Flipbook } from "./Flipbook";
import { ButtonLink, Container, Heading, Reveal } from "./ui";

export function PortfolioSection({ text }: { text: Content }) {
  const download = (
    <>
      <FileDown aria-hidden="true" />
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
              <ButtonLink href={team.portfolioUrl} download={`TOLQYN-${team.number}-Portfolio.pdf`}>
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
