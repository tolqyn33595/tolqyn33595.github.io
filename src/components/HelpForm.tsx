import { useState, type FormEvent } from "react";
import { LifeBuoy, MessageCircle } from "lucide-react";
import { team, type Content } from "../content";
import { cn } from "../lib";
import { Reveal } from "./ui";

/**
 * Lets new teams ask TOLQYN for help. Nothing is stored: the form only composes a message
 * and opens it in the captain's WhatsApp, where the visitor decides to send it.
 */
export function HelpForm({ text }: { text: Content }) {
  const [topics, setTopics] = useState<string[]>([]);

  const toggle = (topic: string) =>
    setTopics((current) => (current.includes(topic) ? current.filter((item) => item !== topic) : [...current, topic]));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    const labels = text.helpLabels;
    const lines = [
      text.helpGreeting,
      `${labels.team}: ${field("team")}`,
      field("city") && `${labels.city}: ${field("city")}`,
      topics.length > 0 && `${labels.topics}: ${topics.join(", ")}`,
      field("message") && `${labels.message}: ${field("message")}`,
    ].filter(Boolean);
    const url = `https://wa.me/${team.captainWhatsApp}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Reveal className="help">
      <div className="help__intro">
        <span className="help__icon">
          <LifeBuoy aria-hidden="true" />
        </span>
        <h3>{text.helpTitle}</h3>
        <p>{text.helpText}</p>
      </div>

      <form className="help__form" onSubmit={submit}>
        <div className="help__row">
          <label>
            {text.helpTeam}
            <input name="team" required maxLength={60} autoComplete="organization" />
          </label>
          <label>
            {text.helpCity}
            <input name="city" maxLength={40} autoComplete="address-level2" />
          </label>
        </div>

        <fieldset className="help__topics">
          <legend>{text.helpTopics}</legend>
          {text.helpTopicList.map((topic) => (
            <button
              key={topic}
              type="button"
              aria-pressed={topics.includes(topic)}
              className={cn(topics.includes(topic) && "is-active")}
              onClick={() => toggle(topic)}
            >
              {topic}
            </button>
          ))}
        </fieldset>

        <label>
          {text.helpMessage}
          <textarea name="message" rows={3} maxLength={500} />
        </label>

        <div className="help__actions">
          <button type="submit" className="help__send">
            <MessageCircle aria-hidden="true" />
            {text.helpSend}
          </button>
          <p>{text.helpNote}</p>
        </div>
      </form>
    </Reveal>
  );
}
