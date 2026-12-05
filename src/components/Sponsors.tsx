import { MessageCircle, Phone } from "lucide-react";
import { team, type Content } from "../content";
import { Accent, ButtonLink, Container, Heading, Reveal, TolqynMark, Waves } from "./ui";

export function SponsorsSection({ text, whatsappHref }: { text: Content; whatsappHref: string }) {
  return (
    <section id="sponsors" className="section section--deep">
      <Container>
        <Reveal>
          <Heading index="06" label={text.sponsorsLabel} title={text.sponsorsTitle} text={text.sponsorsText} />
        </Reveal>
        <Reveal>
          <div className="sponsor">
            <TolqynMark className="sponsor__whale" />
            <div className="sponsor__content">
              <div>
                <span className="pill">{text.sponsorshipTag}</span>
                <h3>
                  <Accent title={text.sponsorCta} />
                </h3>
                <p className="sponsor__captain">
                  <MessageCircle aria-hidden="true" />
                  {text.captainContact}
                </p>
              </div>
              <div className="sponsor__actions">
                <ButtonLink href={whatsappHref} target="_blank" rel="noreferrer">
                  <MessageCircle aria-hidden="true" />
                  {text.whatsapp}
                </ButtonLink>
                <a className="sponsor__phone" href={`tel:${team.captainPhone.replace(/\s/g, "")}`}>
                  <Phone aria-hidden="true" />
                  {team.captainPhone}
                </a>
              </div>
            </div>
            <Waves className="sponsor__waves" />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
