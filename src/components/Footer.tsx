import { ArrowUp, ArrowUpRight, MapPin } from "lucide-react";
import { allTargets, records, seasonResources, socials, team, type Content } from "../content";
import { SocialIcon } from "./SocialIcon";
import { Container, TolqynMark } from "./ui";

const YEAR = new Date().getFullYear();

export function Footer({ text }: { text: Content }) {
  return (
    <footer className="footer">
      <svg aria-hidden="true" viewBox="0 0 1440 80" preserveAspectRatio="none" className="footer__edge">
        <path d="M0 40 C 180 80, 360 0, 540 36 S 900 80, 1080 34 S 1320 10, 1440 38 V80 H0 Z" />
      </svg>
      <div aria-hidden="true" className="footer__giant">
        <p>TOLQYN {team.number}</p>
      </div>
      <Container className="footer__inner">
        <div className="footer__grid">
          <div className="footer__brand">
            <a href="#top" className="footer__logo" aria-label="TOLQYN, back to top">
              <TolqynMark />
              <span>
                <strong>TOLQYN</strong>
                <small>FTC #{team.number}</small>
              </span>
            </a>
            <p>{text.footerText}</p>
            <p className="footer__place">
              <MapPin aria-hidden="true" />
              {text.location}
            </p>
          </div>

          <nav aria-label="Footer" className="footer__col">
            <h2>{text.sectionsHeading}</h2>
            <ul>
              {allTargets.map((target, index) => (
                <li key={target}>
                  <a href={`#${target}`}>{text.nav[index]}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer__col">
            <h2>{text.socialsHeading}</h2>
            <ul>
              {socials.map((social) => (
                <li key={social.id}>
                  <a href={social.href} target="_blank" rel="noreferrer" className="footer__social">
                    <SocialIcon id={social.id} />
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h2>{text.linksHeading}</h2>
            <ul>
              {[...records, { label: text.seasonResources, href: seasonResources }].map((record) => (
                <li key={record.href}>
                  <a href={record.href} target="_blank" rel="noreferrer">
                    {record.label}
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>
            © {YEAR} {text.copyright}. One wave. One goal.
          </p>
          <a href="#top" className="round-button" aria-label={text.backToTop} title={text.backToTop}>
            <ArrowUp aria-hidden="true" />
          </a>
        </div>
        <p className="footer__legal">
          FIRST® and FIRST® Tech Challenge are registered trademarks of FIRST®, which is not overseeing, involved with, or
          responsible for this website.
        </p>
      </Container>
    </footer>
  );
}
