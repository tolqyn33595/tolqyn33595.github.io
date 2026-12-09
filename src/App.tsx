import { useEffect, useState } from "react";
import { content, team, whatsappMessage, type Language } from "./content";
import {
  localize,
  publishedData,
  type Award,
  type OutreachItem,
  type SiteData,
  type TeamMember,
} from "./data/team";
import {
  AwardForm,
  EditBar,
  MemberForm,
  Modal,
  OutreachForm,
} from "./components/Editor";
import { EasterEgg } from "./components/EasterEgg";
import { CursorTrail } from "./components/CursorTrail";
import { OceanBackground } from "./components/OceanBackground";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { Navbar } from "./components/Navbar";
import { PortfolioSection } from "./components/Portfolio";
import {
  AwardsSection,
  OutreachSection,
  RobotSection,
  TeamSection,
  Ticker,
} from "./components/Sections";
import { SponsorsSection } from "./components/Sponsors";
import { hasEditKey } from "./lib";

const DRAFT_KEY = "tolqyn-draft";

type OldMember = {
  id: string;
  name: string;
  roles?: string[];
  responsibility?: string;
  photo?: string;
};

type ListKey = "members" | "awards" | "outreach";
const LIST_KEYS: ListKey[] = ["members", "awards", "outreach"];

/** A browser draft also remembers which published items existed when it was saved. */
type Draft = Partial<SiteData> & { base?: Partial<Record<ListKey, string[]>> };

const publishedIds = () =>
  Object.fromEntries(
    LIST_KEYS.map((key) => [key, publishedData[key].map((item) => item.id)]),
  ) as Record<ListKey, string[]>;

/**
 * Combines the published list with this browser's draft: items edited or added in the draft win,
 * items deleted in the draft stay deleted, and items published after the draft was made still appear.
 */
function mergeList<T extends { id: string }>(
  published: T[],
  draft: T[] | undefined,
  base: string[] | undefined,
): T[] {
  if (!draft) return published;
  if (published.length === 0) return [];
  const drafted = new Map(draft.map((item) => [item.id, item]));
  const known = new Set(base ?? []);
  const merged: T[] = [];
  for (const item of published) {
    const edited = drafted.get(item.id);
    if (edited) merged.push(edited);
    else if (!known.has(item.id)) merged.push(item);
  }
  const publishedSet = new Set(published.map((item) => item.id));
  for (const item of draft) if (!publishedSet.has(item.id)) merged.push(item);
  return merged;
}

/** Draft saved in this browser by edit mode, or older drafts from the previous version of the site. */
function loadData(): SiteData {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Draft;
      return {
        members: mergeList(
          publishedData.members,
          saved.members,
          saved.base?.members,
        ),
        awards: mergeList(
          publishedData.awards,
          saved.awards,
          saved.base?.awards,
        ),
        outreach: mergeList(
          publishedData.outreach,
          saved.outreach,
          saved.base?.outreach,
        ),
      };
    }
    const oldMembers = JSON.parse(
      localStorage.getItem("tolqyn-members") ?? "[]",
    ) as OldMember[];
    const oldAwards = JSON.parse(
      localStorage.getItem("tolqyn-awards") ?? "[]",
    ) as Award[];
    if (oldMembers.length || oldAwards.length) {
      return {
        members: [
          ...publishedData.members,
          ...oldMembers.map((member) => ({
            id: member.id,
            name: member.name,
            role: (member.roles ?? []).join(", "),
            bio: member.responsibility ?? "",
            photo: member.photo ?? "",
          })),
        ],
        awards: [...publishedData.awards, ...oldAwards],
        outreach: publishedData.outreach,
      };
    }
  } catch {
    // Unreadable or unavailable storage: fall back to the published data.
  }
  return publishedData;
}

function readLanguage(): Language {
  try {
    const stored = localStorage.getItem("tolqyn-language");
    if (stored === "en" || stored === "kk" || stored === "ru") return stored;
  } catch {
    // ignore
  }
  return "en";
}

type ModalState =
  | { kind: "member"; member: TeamMember | null }
  | { kind: "award"; award: Award | null }
  | { kind: "award-detail"; award: Award }
  | { kind: "outreach"; item: OutreachItem | null }
  | null;

function App() {
  const [language, setLanguage] = useState<Language>(readLanguage);
  const [data, setData] = useState<SiteData>(loadData);
  const [modal, setModal] = useState<ModalState>(null);
  const [storageError, setStorageError] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const text = content[language] ?? content.en;

  // Edit mode opens only with the team's private link (?edit=<key>).
  useEffect(() => {
    let alive = true;
    void hasEditKey().then((ok) => alive && setEditMode(ok));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem("tolqyn-language", language);
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    const scrollToLinkedSection = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      // The first native hash jump can happen before React has mounted the sections.
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() => {
          const target = document.getElementById(id);
          if (!target) return;
          const root = document.documentElement;
          const previousBehavior = root.style.scrollBehavior;
          root.style.scrollBehavior = "auto";
          target.scrollIntoView({ block: "start" });
          window.requestAnimationFrame(() => {
            root.style.scrollBehavior = previousBehavior;
          });
        }),
      );
    };

    scrollToLinkedSection();
    window.addEventListener("hashchange", scrollToLinkedSection);
    return () => window.removeEventListener("hashchange", scrollToLinkedSection);
  }, []);

  useEffect(() => {
    if (!modal) return;
    const onKey = (event: KeyboardEvent) =>
      event.key === "Escape" && setModal(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal]);

  const update = (next: SiteData) => {
    setData(next);
    try {
      const draft: Draft = { ...next, base: publishedIds() };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  };

  const upsert = <T extends { id: string }>(list: T[], item: T) =>
    list.some((entry) => entry.id === item.id)
      ? list.map((entry) => (entry.id === item.id ? item : entry))
      : [...list, item];

  const download = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "site.json";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const reset = () => {
    try {
      localStorage.removeItem(DRAFT_KEY);
      localStorage.removeItem("tolqyn-members");
      localStorage.removeItem("tolqyn-awards");
    } catch {
      // ignore
    }
    setData(publishedData);
    setStorageError(false);
  };

  const whatsappHref = `https://wa.me/${team.captainWhatsApp}?text=${encodeURIComponent(whatsappMessage[language])}`;

  return (
    <div className="site" lang={language}>
      <OceanBackground />
      <CursorTrail />
      <EasterEgg text={text} />
      <Navbar text={text} language={language} onLanguage={setLanguage} />
      <main id="main">
        <Hero text={text} />
        <TeamSection
          text={text}
          language={language}
          members={data.members}
          editMode={editMode}
          onAdd={() => setModal({ kind: "member", member: null })}
          onEdit={(member) => setModal({ kind: "member", member })}
          onRemove={(id) =>
            update({
              ...data,
              members: data.members.filter((member) => member.id !== id),
            })
          }
        />
        <RobotSection text={text} />
        <AwardsSection
          text={text}
          language={language}
          awards={data.awards}
          editMode={editMode}
          onAdd={() => setModal({ kind: "award", award: null })}
          onOpen={(award) => setModal({ kind: "award-detail", award })}
          onEdit={(award) => setModal({ kind: "award", award })}
          onRemove={(id) =>
            update({
              ...data,
              awards: data.awards.filter((award) => award.id !== id),
            })
          }
        />
        <Ticker />
        <OutreachSection
          text={text}
          language={language}
          items={data.outreach}
          editMode={editMode}
          onAdd={() => setModal({ kind: "outreach", item: null })}
          onEdit={(item) => setModal({ kind: "outreach", item })}
          onRemove={(id) =>
            update({
              ...data,
              outreach: data.outreach.filter((item) => item.id !== id),
            })
          }
        />
        <PortfolioSection text={text} />
        <SponsorsSection text={text} whatsappHref={whatsappHref} />
      </main>
      <Footer text={text} />

      {editMode && (
        <EditBar
          text={text}
          error={storageError}
          onDownload={download}
          onReset={reset}
        />
      )}

      {modal?.kind === "member" && (
        <Modal label={text.edit.memberTitle} onClose={() => setModal(null)}>
          <MemberForm
            text={text}
            language={language}
            member={modal.member}
            onCancel={() => setModal(null)}
            onSave={(member) => {
              update({ ...data, members: upsert(data.members, member) });
              setModal(null);
            }}
          />
        </Modal>
      )}
      {modal?.kind === "award" && (
        <Modal label={text.edit.awardTitle} onClose={() => setModal(null)}>
          <AwardForm
            text={text}
            language={language}
            award={modal.award}
            onCancel={() => setModal(null)}
            onSave={(award) => {
              update({ ...data, awards: upsert(data.awards, award) });
              setModal(null);
            }}
          />
        </Modal>
      )}
      {modal?.kind === "outreach" && (
        <Modal label={text.edit.activityTitle} onClose={() => setModal(null)}>
          <OutreachForm
            text={text}
            language={language}
            item={modal.item}
            onCancel={() => setModal(null)}
            onSave={(item) => {
              update({ ...data, outreach: upsert(data.outreach, item) });
              setModal(null);
            }}
          />
        </Modal>
      )}
      {modal?.kind === "award-detail" && (
        <Modal
          label={localize(modal.award.title, language)}
          onClose={() => setModal(null)}
        >
          <div className="award-detail">
            <span className="pill">
              {[localize(modal.award.placement, language), modal.award.year]
                .filter(Boolean)
                .join(" · ")}
            </span>
            <h2>{localize(modal.award.title, language)}</h2>
            <p className="award-detail__event">
              {localize(modal.award.event, language)}
            </p>
            {localize(modal.award.description, language) && (
              <p>{localize(modal.award.description, language)}</p>
            )}
            {modal.award.certificate && (
              <img
                src={modal.award.certificate}
                alt={localize(modal.award.title, language)}
              />
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

export default App;
