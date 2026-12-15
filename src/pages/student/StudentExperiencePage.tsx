import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Briefcase,
  CalendarRange,
  ExternalLink,
  FileText,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { DashboardHeader, Panel } from "../../components/dashboard/ui";
import { Button } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import { Field, Input, Select, Textarea } from "../../components/common/Field";
import { Modal } from "../../components/common/Modal";
import { PageLoader } from "../../components/common/Spinner";
import { useToast } from "../../components/common/Toast";
import { useAuth } from "../../context/AuthContext";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useStudentProfile } from "../../hooks/useStudentProfile";
import { studentsApi } from "../../services/api";
import type { ExperienceAttachment, ExperienceAttachmentType, ExperienceEntry } from "../../types";
import { isDataUrl, safeExternalUrl } from "../../utils/format";

interface AttachmentForm {
  id: string;
  label: string;
  url: string;
  type: ExperienceAttachmentType;
}

interface EntryForm {
  role: string;
  organization: string;
  period: string;
  description: string;
  attachments: AttachmentForm[];
}

const emptyForm: EntryForm = {
  role: "",
  organization: "",
  period: "",
  description: "",
  attachments: [],
};

const attachmentTypes: Array<{ value: ExperienceAttachmentType; label: string }> = [
  { value: "image", label: "Image" },
  { value: "certificate", label: "Certificate" },
  { value: "document", label: "Document" },
  { value: "link", label: "External link" },
];

export function StudentExperiencePage() {
  useDocumentTitle("Experience");
  const { user } = useAuth();
  const { student, loading } = useStudentProfile(user?.username);
  const { toast } = useToast();
  const [entries, setEntries] = useState<ExperienceEntry[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EntryForm>(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceEntry | null>(null);

  useEffect(() => {
    if (student) setEntries(student.experience);
  }, [student]);

  const dirty = useMemo(() => {
    if (!student) return false;
    return JSON.stringify(entries) !== JSON.stringify(student.experience);
  }, [entries, student]);

  if (loading || !student) return <PageLoader label="Loading experience" />;

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (entry: ExperienceEntry) => {
    setEditingId(entry.id);
    setForm({
      role: entry.role,
      organization: entry.organization,
      period: entry.period,
      description: entry.description,
      attachments: (entry.attachments ?? []).map((attachment) => ({ ...attachment })),
    });
    setError("");
    setModalOpen(true);
  };

  const set = <K extends keyof EntryForm>(key: K, value: EntryForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const addAttachment = () => {
    setForm((current) => ({
      ...current,
      attachments: [
        ...current.attachments,
        {
          id: `att-${Date.now()}-${current.attachments.length}`,
          label: "",
          url: "",
          type: "link",
        },
      ],
    }));
  };

  const updateAttachment = (id: string, patch: Partial<AttachmentForm>) => {
    setForm((current) => ({
      ...current,
      attachments: current.attachments.map((attachment) =>
        attachment.id === id ? { ...attachment, ...patch } : attachment,
      ),
    }));
  };

  const removeAttachment = (id: string) => {
    setForm((current) => ({
      ...current,
      attachments: current.attachments.filter((attachment) => attachment.id !== id),
    }));
  };

  const uploadAttachment = (id: string, file: File) => {
    if (file.size > 1_500_000) {
      toast({
        title: "File is too large",
        message: "Choose a file under 1.5 MB so it can be stored in this browser.",
        tone: "error",
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      setForm((current) => ({
        ...current,
        attachments: current.attachments.map((attachment) => {
          const inferredType: ExperienceAttachmentType =
            attachment.type === "link"
              ? file.type.startsWith("image/")
                ? "image"
                : "document"
              : attachment.type;
          return attachment.id === id
            ? {
                ...attachment,
                url: reader.result as string,
                label: attachment.label.trim() || file.name,
                type: inferredType,
              }
            : attachment;
        }),
      }));
    };
    reader.readAsDataURL(file);
  };

  const saveEntry = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!form.role.trim() || !form.organization.trim() || !form.period.trim()) {
      setError("Role, organisation, and period are required.");
      return;
    }
    if (form.description.trim().length < 20) {
      setError("Describe the work in at least 20 characters.");
      return;
    }
    const attachments = form.attachments.filter(
      (attachment) => attachment.label.trim() || attachment.url.trim(),
    );
    if (attachments.some((attachment) => !attachment.label.trim() || !attachment.url.trim())) {
      setError("Each documentation attachment needs a label and a URL.");
      return;
    }
    if (
      attachments.some(
        (attachment) =>
          !isDataUrl(attachment.url) && !safeExternalUrl(attachment.url),
      )
    ) {
      setError("Attachment links must start with http:// or https://.");
      return;
    }

    const entry: ExperienceEntry = {
      id: editingId ?? `exp-${Date.now()}`,
      role: form.role.trim(),
      organization: form.organization.trim(),
      period: form.period.trim(),
      description: form.description.trim(),
      attachments: attachments.map((attachment) => ({
        id: attachment.id,
        label: attachment.label.trim(),
        url: isDataUrl(attachment.url)
          ? attachment.url.trim()
          : safeExternalUrl(attachment.url),
        type: attachment.type,
      })) as ExperienceAttachment[],
    };

    setEntries((current) =>
      editingId
        ? current.map((item) => (item.id === editingId ? entry : item))
        : [...current, entry],
    );
    setModalOpen(false);
  };

  const persist = async () => {
    setSaving(true);
    try {
      await studentsApi.update(student.username, { experience: entries });
      toast({
        title: "Experience saved",
        message: "Your portfolio experience section has been updated.",
        tone: "success",
      });
    } catch (saveError) {
      toast({
        title: "Could not save experience",
        message: saveError instanceof Error ? saveError.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const remove = (entry: ExperienceEntry) => {
    setEntries((current) => current.filter((item) => item.id !== entry.id));
    setDeleteTarget(null);
    toast({ title: "Entry removed", message: `${entry.role} — remember to save.`, tone: "info" });
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="Portfolio content"
        title="Where you have worked."
        description="Internships, school roles, freelance work, and team projects. Be honest about the scope and the outcome."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={openCreate} iconLeft={<Plus size={13} />}>
              Add experience
            </Button>
            <Button
              size="sm"
              onClick={() => void persist()}
              loading={saving}
              disabled={!dirty}
              iconLeft={<Save size={13} />}
            >
              Save changes
            </Button>
          </>
        }
      />

      {dirty && (
        <div className="border border-amber-600/20 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          You have unsaved changes. Save them to update your public portfolio.
        </div>
      )}

      <Panel
        title={`Experience (${entries.length})`}
        description="Shown in the order they appear on your portfolio."
        action={
          <Button variant="ghost" size="sm" onClick={openCreate} iconLeft={<Plus size={13} />}>
            Add entry
          </Button>
        }
        padded={false}
      >
        {entries.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<Briefcase size={20} />}
              title="No experience yet"
              description="Add an internship, a leadership role, a freelance project, or a meaningful contribution to a team. It does not have to be paid work."
              action={
                <Button onClick={openCreate} iconLeft={<Plus size={14} />}>
                  Add your first entry
                </Button>
              }
            />
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {entries.map((entry) => (
              <li key={entry.id} className="group p-5 sm:px-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold tracking-[-0.02em] text-ink">
                        {entry.role}
                      </h3>
                      <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-electric-dark">
                        {entry.period}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-ink-soft">{entry.organization}</p>
                    <p className="mt-2 max-w-2xl text-[0.8125rem] leading-relaxed text-ink-soft">
                      {entry.description}
                    </p>
                    {(entry.attachments ?? []).length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {(entry.attachments ?? []).map((attachment) => {
                          const data = isDataUrl(attachment.url);
                          const href = data
                            ? attachment.url
                            : safeExternalUrl(attachment.url);
                          if (!href) return null;
                          return (
                            <li key={attachment.id}>
                              <a
                                href={href}
                                target={data ? undefined : "_blank"}
                                download={data ? attachment.label : undefined}
                                rel="noreferrer noopener"
                                className="inline-flex items-center gap-1.5 border border-line bg-canvas px-2.5 py-1.5 text-[0.6875rem] font-medium text-ink-soft transition hover:border-electric hover:text-electric"
                              >
                                {attachment.type === "link" ? (
                                  <ExternalLink size={11} />
                                ) : (
                                  <FileText size={11} />
                                )}
                                {attachment.label}
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(entry)}
                      className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-electric hover:text-electric"
                      aria-label={`Edit ${entry.role}`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(entry)}
                      className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-signal hover:text-signal"
                      aria-label={`Remove ${entry.role}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="border border-line bg-paper p-5">
          <CalendarRange size={17} className="text-electric" />
          <p className="mt-3 text-xs font-semibold text-ink">Keep periods specific</p>
          <p className="mt-1 text-[0.6875rem] leading-relaxed text-ink-faint">
            “2025 — 2026” or “3 months · Jan — Apr 2026” reads better than a vague year.
          </p>
        </div>
        <div className="border border-line bg-paper p-5">
          <Briefcase size={17} className="text-electric" />
          <p className="mt-3 text-xs font-semibold text-ink">Describe the contribution</p>
          <p className="mt-1 text-[0.6875rem] leading-relaxed text-ink-faint">
            Name the team, the problem, and what you personally owned. Recruiters read this
            section closely.
          </p>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit experience" : "Add experience"}
        description="A role, an organisation, and a short account of what you did."
        size="md"
      >
        <form onSubmit={saveEntry} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Role" htmlFor="exp-role" required>
              <Input
                id="exp-role"
                value={form.role}
                onChange={(event) => set("role", event.target.value)}
                placeholder="Frontend Developer"
              />
            </Field>
            <Field label="Organisation" htmlFor="exp-org" required>
              <Input
                id="exp-org"
                value={form.organization}
                onChange={(event) => set("organization", event.target.value)}
                placeholder="Nusa Studio"
              />
            </Field>
            <Field label="Period" htmlFor="exp-period" required className="sm:col-span-2">
              <Input
                id="exp-period"
                value={form.period}
                onChange={(event) => set("period", event.target.value)}
                placeholder="4 months · Jan — Apr 2026"
              />
            </Field>
          </div>
          <Field
            label="What did you do?"
            htmlFor="exp-description"
            required
            hint={`${form.description.length} characters`}
          >
            <Textarea
              id="exp-description"
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
              rows={4}
              placeholder="Describe your responsibilities and one concrete outcome."
            />
          </Field>

          <div className="border-t border-line pt-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[0.8125rem] font-semibold text-ink">Documentation</p>
                <p className="mt-0.5 text-[0.6875rem] text-ink-faint">
                  Add images, certificates, documents, or external links.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addAttachment}
                iconLeft={<Plus size={13} />}
              >
                Add
              </Button>
            </div>

            {form.attachments.length === 0 ? (
              <p className="mt-3 border border-dashed border-line px-3 py-3 text-[0.6875rem] text-ink-faint">
                No documentation attached yet. Optional, but useful proof of the work.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {form.attachments.map((attachment) => (
                  <div key={attachment.id} className="border border-line bg-canvas p-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-ink-faint">
                        Attachment
                      </p>
                      <button
                        type="button"
                        onClick={() => removeAttachment(attachment.id)}
                        className="grid size-6 place-items-center text-ink-faint transition hover:text-signal"
                        aria-label="Remove attachment"
                      >
                        <X size={13} />
                      </button>
                    </div>
                    <div className="mt-2 grid gap-2 sm:grid-cols-[7.5rem_1fr]">
                      <Select
                        value={attachment.type}
                        onChange={(event) =>
                          updateAttachment(attachment.id, {
                            type: event.target.value as ExperienceAttachmentType,
                          })
                        }
                        aria-label="Attachment type"
                      >
                        {attachmentTypes.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </Select>
                      <Input
                        value={attachment.label}
                        onChange={(event) =>
                          updateAttachment(attachment.id, { label: event.target.value })
                        }
                        placeholder="Label"
                        aria-label="Attachment label"
                      />
                    </div>
                    <label className="mt-2 flex cursor-pointer items-center gap-2 border border-line bg-paper px-3 py-2 text-[0.6875rem] font-medium text-ink-soft transition hover:border-electric hover:text-electric">
                      <FileText size={13} />
                      Upload image, certificate, or document
                      <input
                        type="file"
                        accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.txt"
                        className="sr-only"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) uploadAttachment(attachment.id, file);
                          event.target.value = "";
                        }}
                      />
                    </label>
                    <Input
                      className="mt-2"
                      value={attachment.url}
                      onChange={(event) =>
                        updateAttachment(attachment.id, { url: event.target.value })
                      }
                      placeholder="Or paste an external URL: https://…"
                      aria-label="Attachment URL"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <p className="text-xs font-medium text-signal" role="alert">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingId ? "Update entry" : "Add entry"}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove this entry?"
        description="The entry will disappear from the list. Save changes to apply it to your portfolio."
        size="sm"
      >
        <p className="text-sm leading-relaxed text-ink-soft">
          Remove <strong className="font-semibold text-ink">{deleteTarget?.role}</strong> at{" "}
          {deleteTarget?.organization}?
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
            Keep entry
          </Button>
          <Button
            variant="danger"
            onClick={() => deleteTarget && remove(deleteTarget)}
          >
            Remove entry
          </Button>
        </div>
      </Modal>
    </div>
  );
}
