import type { Language } from "../content";
import { asset } from "../asset";
import published from "./site.json";

/** Plain text, or the same text in each site language. */
export type Text = string | Partial<Record<Language, string>>;

export type TeamMember = {
  id: string;
  name: Text;
  role: Text;
  bio: Text;
  /** Image URL or an uploaded photo (data URL). Empty for the logo placeholder. */
  photo: string;
  captain?: boolean;
  mentor?: boolean;
};

export type Award = {
  id: string;
  title: Text;
  event: Text;
  year: string;
  placement: Text;
  description: Text;
  /** Certificate image URL or an uploaded photo (data URL). */
  certificate: string;
};

/** An outreach activity the team actually ran (added in edit mode). */
export type OutreachItem = {
  id: string;
  tag: Text;
  title: Text;
  text: Text;
  points: Text[];
  photos?: string[];
};

export type SiteData = {
  members: TeamMember[];
  awards: Award[];
  outreach: OutreachItem[];
};

/**
 * Published team data. To publish changes made in edit mode (open the site with `?edit`),
 * download the data file there and replace src/data/site.json with it.
 */
const sourceData = published as SiteData;
export const publishedData: SiteData = {
  ...sourceData,
  members: sourceData.members.map((member) => ({
    ...member,
    photo: member.photo.startsWith("/") ? asset(member.photo) : member.photo,
  })),
  awards: sourceData.awards.map((award) => ({
    ...award,
    certificate: award.certificate.startsWith("/") ? asset(award.certificate) : award.certificate,
  })),
};

export const localize = (value: Text | undefined, language: Language) =>
  !value
    ? ""
    : typeof value === "string"
      ? value
      : (value[language] ?? value.en ?? Object.values(value)[0] ?? "");
