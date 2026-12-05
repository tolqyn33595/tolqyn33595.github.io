import { useState, type FormEvent } from "react";
import {
  Download,
  ImagePlus,
  LogOut,
  PencilLine,
  RotateCcw,
  X,
} from "lucide-react";
import type { Content, Language } from "../content";
import {
  localize,
  type Award,
  type OutreachItem,
  type TeamMember,
  type Text,
} from "../data/team";
import { compressImage } from "../lib";
import { TolqynMark } from "./ui";

/** Keeps the original (possibly translated) value when the field was not changed. */
const keep = (
  original: Text | undefined,
  typed: string,
  language: Language,
): Text =>
  original !== undefined && localize(original, language) === typed
    ? original
    : typed;

export function EditBar({
  text,
  error,
  onDownload,
  onReset,
}: {
  text: Content;
  error: boolean;
  onDownload: () => void;
  onReset: () => void;
}) {
  const labels = text.edit;
  return (
    <div className="edit-bar" role="region" aria-label={labels.mode}>
      <span className="edit-bar__title">
        <PencilLine aria-hidden="true" />
        {labels.mode}
      </span>
      <span className="edit-bar__note">
        {error ? labels.storageFull : labels.note}
      </span>
      <span className="edit-bar__actions">
        <button type="button" onClick={onDownload}>
          <Download aria-hidden="true" />
          {labels.download}
        </button>
        <button
          type="button"
          onClick={() => window.confirm(labels.resetConfirm) && onReset()}
        >
          <RotateCcw aria-hidden="true" />
          {labels.reset}
        </button>
        <a href={`${window.location.pathname}${window.location.hash}`}>
          <LogOut aria-hidden="true" />
          {labels.exit}
        </a>
      </span>
    </div>
  );
}

export function Modal({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={label}
      >
        <button
          className="modal__close round-button"
          type="button"
          aria-label="Close"
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </button>
        {children}
      </section>
    </div>
  );
}

function PhotoField({
  label,
  value,
  onChange,
  labels,
  maxSide,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  labels: Content["edit"];
  maxSide: number;
}) {
  return (
    <div className="photo-field">
      <span className="photo-field__label">{label}</span>
      <div className="photo-field__row">
        <span className="photo-field__preview">
          {value ? <img src={value} alt="" /> : <TolqynMark />}
        </span>
        <span className="photo-field__buttons">
          <label className="modal__button">
            <ImagePlus aria-hidden="true" />
            {labels.choosePhoto}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (event) => {
                const input = event.currentTarget;
                const file = input.files?.[0];
                input.value = "";
                if (file) onChange(await compressImage(file, maxSide));
              }}
            />
          </label>
          {value && (
            <button
              type="button"
              className="modal__button modal__button--quiet"
              onClick={() => onChange("")}
            >
              {labels.removePhoto}
            </button>
          )}
        </span>
      </div>
    </div>
  );
}

export function MemberForm({
  text,
  language,
  member,
  onSave,
  onCancel,
}: {
  text: Content;
  language: Language;
  member: TeamMember | null;
  onSave: (member: TeamMember) => void;
  onCancel: () => void;
}) {
  const labels = text.edit;
  const [photo, setPhoto] = useState(member?.photo ?? "");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    onSave({
      id: member?.id ?? crypto.randomUUID(),
      name: keep(member?.name, field("name"), language),
      role: keep(member?.role, field("role"), language),
      bio: keep(member?.bio, field("bio"), language),
      photo,
      captain: data.get("captain") === "on",
      mentor: data.get("mentor") === "on",
    });
  };

  return (
    <form onSubmit={submit} className="edit-form">
      <h2>{labels.memberTitle}</h2>
      <PhotoField
        label={labels.photo}
        value={photo}
        onChange={setPhoto}
        labels={labels}
        maxSide={720}
      />
      <label>
        {labels.name}
        <input
          name="name"
          required
          maxLength={80}
          defaultValue={localize(member?.name, language)}
        />
      </label>
      <label>
        {labels.role}
        <input
          name="role"
          maxLength={60}
          defaultValue={localize(member?.role, language)}
        />
      </label>
      <label>
        {labels.bio}
        <textarea
          name="bio"
          rows={3}
          maxLength={300}
          defaultValue={localize(member?.bio, language)}
        />
      </label>
      <label className="edit-form__check">
        <input
          type="checkbox"
          name="captain"
          defaultChecked={member?.captain ?? false}
        />
        {labels.captain}
      </label>
      <label className="edit-form__check">
        <input
          type="checkbox"
          name="mentor"
          defaultChecked={member?.mentor ?? false}
        />
        {labels.mentor}
      </label>
      <div className="modal__actions">
        <button
          className="modal__button modal__button--quiet"
          type="button"
          onClick={onCancel}
        >
          {labels.cancel}
        </button>
        <button className="modal__button modal__button--primary" type="submit">
          {labels.save}
        </button>
      </div>
    </form>
  );
}

export function AwardForm({
  text,
  language,
  award,
  onSave,
  onCancel,
}: {
  text: Content;
  language: Language;
  award: Award | null;
  onSave: (award: Award) => void;
  onCancel: () => void;
}) {
  const labels = text.edit;
  const [certificate, setCertificate] = useState(award?.certificate ?? "");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    onSave({
      id: award?.id ?? crypto.randomUUID(),
      title: keep(award?.title, field("title"), language),
      event: keep(award?.event, field("event"), language),
      year: field("year"),
      placement: keep(award?.placement, field("placement"), language),
      description: keep(award?.description, field("description"), language),
      certificate,
    });
  };

  return (
    <form onSubmit={submit} className="edit-form">
      <h2>{labels.awardTitle}</h2>
      <PhotoField
        label={labels.certificate}
        value={certificate}
        onChange={setCertificate}
        labels={labels}
        maxSide={1400}
      />
      <label>
        {labels.awardName}
        <input
          name="title"
          required
          maxLength={100}
          defaultValue={localize(award?.title, language)}
        />
      </label>
      <label>
        {labels.event}
        <input
          name="event"
          required
          maxLength={100}
          defaultValue={localize(award?.event, language)}
        />
      </label>
      <div className="edit-form__row">
        <label>
          {labels.year}
          <input
            name="year"
            inputMode="numeric"
            pattern="[0-9]{4}"
            maxLength={4}
            defaultValue={award?.year ?? ""}
          />
        </label>
        <label>
          {labels.placement}
          <input
            name="placement"
            maxLength={60}
            defaultValue={localize(award?.placement, language)}
          />
        </label>
      </div>
      <label>
        {labels.description}
        <textarea
          name="description"
          rows={3}
          maxLength={400}
          defaultValue={localize(award?.description, language)}
        />
      </label>
      <div className="modal__actions">
        <button
          className="modal__button modal__button--quiet"
          type="button"
          onClick={onCancel}
        >
          {labels.cancel}
        </button>
        <button className="modal__button modal__button--primary" type="submit">
          {labels.save}
        </button>
      </div>
    </form>
  );
}

export function OutreachForm({
  text,
  language,
  item,
  onSave,
  onCancel,
}: {
  text: Content;
  language: Language;
  item: OutreachItem | null;
  onSave: (item: OutreachItem) => void;
  onCancel: () => void;
}) {
  const labels = text.edit;
  const originalPoints = (item?.points ?? [])
    .map((point) => localize(point, language))
    .join("\n");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    const typedPoints = field("points");
    onSave({
      id: item?.id ?? crypto.randomUUID(),
      tag: keep(item?.tag, field("tag"), language),
      title: keep(item?.title, field("title"), language),
      text: keep(item?.text, field("text"), language),
      points:
        item && typedPoints === originalPoints
          ? item.points
          : typedPoints
              .split("\n")
              .map((point) => point.trim())
              .filter(Boolean),
    });
  };

  return (
    <form onSubmit={submit} className="edit-form">
      <h2>{labels.activityTitle}</h2>
      <label>
        {labels.category}
        <input
          name="tag"
          maxLength={40}
          defaultValue={localize(item?.tag, language)}
        />
      </label>
      <label>
        {labels.activityName}
        <input
          name="title"
          required
          maxLength={90}
          defaultValue={localize(item?.title, language)}
        />
      </label>
      <label>
        {labels.description}
        <textarea
          name="text"
          rows={3}
          maxLength={400}
          defaultValue={localize(item?.text, language)}
        />
      </label>
      <label>
        {labels.points}
        <textarea
          name="points"
          rows={3}
          maxLength={300}
          defaultValue={originalPoints}
        />
      </label>
      <div className="modal__actions">
        <button
          className="modal__button modal__button--quiet"
          type="button"
          onClick={onCancel}
        >
          {labels.cancel}
        </button>
        <button className="modal__button modal__button--primary" type="submit">
          {labels.save}
        </button>
      </div>
    </form>
  );
}
