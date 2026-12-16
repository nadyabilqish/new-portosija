import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Award, ExternalLink, Medal, Pencil, Plus, Save, Sparkles, Trash2 } from "lucide-react";
import { DashboardHeader, Panel } from "../../components/dashboard/ui";
import { Button } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import { Field, Input, Textarea } from "../../components/common/Field";
import { ImageUpload } from "../../components/common/ImageUpload";
import { Modal } from "../../components/common/Modal";
import { PageLoader } from "../../components/common/Spinner";
import { useToast } from "../../components/common/Toast";
import { useAuth } from "../../context/AuthContext";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useStudentProfile } from "../../hooks/useStudentProfile";
import { studentsApi } from "../../services/api";
import type { AchievementEntry } from "../../types";
import {
  formatDate,
  localDateInput,
  normalizeDateInput,
  safeExternalUrl,
} from "../../utils/format";

interface EntryForm {
  title: string;
  description: string;
  date: string;
  organization: string;
  image: string;
  proofLabel: string;
  proofUrl: string;
}

const emptyForm: EntryForm = {
  title: "",
  description: "",
  date: localDateInput(),
  organization: "",
  image: "",
  proofLabel: "",
  proofUrl: "",
};

export function StudentAchievementsPage() {
  useDocumentTitle("Achievements");
  const { user } = useAuth();
  const { student, loading } = useStudentProfile(user?.username);
  const { toast } = useToast();
  const [entries, setEntries] = useState<AchievementEntry[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EntryForm>(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AchievementEntry | null>(null);

  useEffect(() => {
    if (student) setEntries(student.achievements);
  }, [student]);

  const dirty = useMemo(() => {
    if (!student) return false;
    return JSON.stringify(entries) !== JSON.stringify(student.achievements);
  }, [entries, student]);

  if (loading || !student) return <PageLoader label="Loading achievements" />;

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (entry: AchievementEntry) => {
    setEditingId(entry.id);
    setForm({
      title: entry.title,
      description: entry.description,
      date: normalizeDateInput(entry.date),
      organization: entry.organization,
      image: entry.image ?? "",
      proofLabel: entry.proof?.label ?? "",
      proofUrl: entry.proof?.url ?? "",
    });
    setError("");
    setModalOpen(true);
  };

  const set = <K extends keyof EntryForm>(key: K, value: EntryForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const saveEntry = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (
      !form.title.trim() ||
      !form.organization.trim() ||
      !form.date.trim() ||
      !form.description.trim()
    ) {
      setError("Title, description, date, and organisation are required.");
      return;
    }
    const proofUrl = form.proofUrl.trim() ? safeExternalUrl(form.proofUrl.trim()) : "";
    if (form.proofUrl.trim() && !proofUrl) {
      setError("Proof URL must start with http:// or https://.");
      return;
    }
    const entry: AchievementEntry = {
      id: editingId ?? `ach-${Date.now()}`,
      title: form.title.trim(),
      description: form.description.trim(),
      date: form.date.trim(),
      organization: form.organization.trim(),
      image: form.image || undefined,
      proof: proofUrl
        ? {
            label: form.proofLabel.trim() || undefined,
            url: proofUrl,
          }
        : undefined,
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
      await studentsApi.update(student.username, { achievements: entries });
      toast({
        title: "Achievements saved",
        message: "Your public achievements are up to date.",
        tone: "success",
      });
    } catch (saveError) {
      toast({
        title: "Could not save achievements",
        message: saveError instanceof Error ? saveError.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const remove = (entry: AchievementEntry) => {
    setEntries((current) => current.filter((item) => item.id !== entry.id));
    setDeleteTarget(null);
    toast({ title: "Achievement removed", tone: "info" });
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="Portfolio content"
        title="Recognition, awards, and proof."
        description="Competitions, certifications, showcases, and meaningful selection. Keep it verifiable and specific."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={openCreate} iconLeft={<Plus size={13} />}>
              Add achievement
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
        title={`Achievements (${entries.length})`}
        description="These appear as a grid of proof on your portfolio."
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
              icon={<Award size={20} />}
              title="No achievements listed"
              description="A certification, a competition result, a showcase selection, or a scholarship counts. Add the details while they are fresh."
              action={
                <Button onClick={openCreate} iconLeft={<Plus size={14} />}>
                  Add an achievement
                </Button>
              }
            />
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {entries.map((entry) => {
              const proofHref = entry.proof ? safeExternalUrl(entry.proof.url) : "";
              return (
              <li key={entry.id} className="p-5 sm:px-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex gap-4">
                    {entry.image ? (
                      <img
                        src={entry.image}
                        alt=""
                        className="mt-0.5 size-16 shrink-0 border border-line object-cover"
                      />
                    ) : (
                      <span className="mt-0.5 grid size-10 shrink-0 place-items-center border border-line bg-canvas text-electric">
                        <Medal size={17} />
                      </span>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-base font-bold leading-snug tracking-[-0.02em] text-ink">
                        {entry.title}
                      </h3>
                      <p className="mt-1 text-sm text-ink-soft">{entry.organization}</p>
                      <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-ink-faint">
                        {formatDate(entry.date)}
                      </p>
                      {entry.description && (
                        <p className="mt-2 max-w-2xl text-[0.8125rem] leading-relaxed text-ink-soft">
                          {entry.description}
                        </p>
                      )}
                      {proofHref && entry.proof && (
                        <a
                          href={proofHref}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="mt-2 inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold text-electric-dark transition hover:text-ink"
                        >
                          <ExternalLink size={11} /> {entry.proof.label || "View proof"}
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(entry)}
                      className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-electric hover:text-electric"
                      aria-label={`Edit ${entry.title}`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(entry)}
                      className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-signal hover:text-signal"
                      aria-label={`Remove ${entry.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="border border-line bg-paper p-5">
          <Sparkles size={17} className="text-electric" />
          <p className="mt-3 text-xs font-semibold text-ink">Lead with the result</p>
          <p className="mt-1 text-[0.6875rem] leading-relaxed text-ink-faint">
            Put the award or selection in the title, then the issuer. Skip the adjectives.
          </p>
        </div>
        <div className="border border-line bg-paper p-5">
          <Award size={17} className="text-electric" />
          <p className="mt-3 text-xs font-semibold text-ink">Quality over quantity</p>
          <p className="mt-1 text-[0.6875rem] leading-relaxed text-ink-faint">
            Three strong, relevant achievements read better than ten minor ones. Add when it
            strengthens the story.
          </p>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit achievement" : "Add achievement"}
        description="The result, the organisation, the date, and optional proof."
        size="md"
      >
        <form onSubmit={saveEntry} className="space-y-4">
          <Field label="Achievement" htmlFor="ach-title" required>
            <Input
              id="ach-title"
              value={form.title}
              onChange={(event) => set("title", event.target.value)}
              placeholder="Top 10 — National Student Design Sprint"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Organisation" htmlFor="ach-organization" required>
              <Input
                id="ach-organization"
                value={form.organization}
                onChange={(event) => set("organization", event.target.value)}
                placeholder="Kemendikbudristek"
              />
            </Field>
            <Field label="Date" htmlFor="ach-date" required>
              <Input
                id="ach-date"
                type="date"
                value={form.date}
                onChange={(event) => set("date", event.target.value)}
              />
            </Field>
          </div>
          <Field
            label="Description"
            htmlFor="ach-description"
            required
            hint={`${form.description.length} characters`}
          >
            <Textarea
              id="ach-description"
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
              rows={3}
              placeholder="What was the challenge, what did you achieve, and why does it matter?"
            />
          </Field>
          <div className="space-y-4 border-t border-line pt-4">
            <p className="text-[0.8125rem] font-semibold text-ink">Proof (optional)</p>
            <p className="mt-0.5 text-[0.6875rem] text-ink-faint">
              Upload a certificate or screenshot, and add a link to a public result if you have one.
            </p>
            <ImageUpload
              bucket="achievement-proofs"
              label="Proof image"
              value={form.image}
              onChange={(value) => set("image", value)}
              hint="A certificate, screenshot, or photo of the award. Stored privately."
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Link label" htmlFor="ach-proof-label" hint="Optional">
                <Input
                  id="ach-proof-label"
                  value={form.proofLabel}
                  onChange={(event) => set("proofLabel", event.target.value)}
                  placeholder="View certificate"
                />
              </Field>
              <Field label="Link URL" htmlFor="ach-proof-url" hint="Optional">
                <Input
                  id="ach-proof-url"
                  value={form.proofUrl}
                  onChange={(event) => set("proofUrl", event.target.value)}
                  placeholder="https://…"
                />
              </Field>
            </div>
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
        title="Remove this achievement?"
        description="It will disappear from the list. Save changes to apply it to your portfolio."
        size="sm"
      >
        <p className="text-sm leading-relaxed text-ink-soft">
          Remove <strong className="font-semibold text-ink">{deleteTarget?.title}</strong>?
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
            Keep entry
          </Button>
          <Button variant="danger" onClick={() => deleteTarget && remove(deleteTarget)}>
            Remove entry
          </Button>
        </div>
      </Modal>
    </div>
  );
}
