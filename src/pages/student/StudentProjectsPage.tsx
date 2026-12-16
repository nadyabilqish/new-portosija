import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  FolderKanban,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Link } from "react-router";
import { DashboardHeader, Panel } from "../../components/dashboard/ui";
import { Badge } from "../../components/common/Badge";
import { Button } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import { Field, Input, Select, Textarea } from "../../components/common/Field";
import { ImageUpload, MultiImageUpload } from "../../components/common/ImageUpload";
import { Modal } from "../../components/common/Modal";
import { PageLoader } from "../../components/common/Spinner";
import { TagInput } from "../../components/common/TagInput";
import { ProjectCover } from "../../components/project/ProjectCover";
import { useToast } from "../../components/common/Toast";
import {
  MAX_PROJECT_IMAGES,
  PROJECT_CATEGORY_SUGGESTIONS,
  VISUAL_STYLE_SUGGESTIONS,
  visualStyleLabel,
} from "../../config/taxonomy";
import { useAuth } from "../../context/AuthContext";
import { useApiData } from "../../hooks/useApiData";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useStudentProfile } from "../../hooks/useStudentProfile";
import { projectsApi, type ProjectDraft } from "../../services/api";
import type { Project } from "../../types";
import { cn, formatDate } from "../../utils/format";

interface ProjectFormState {
  title: string;
  category: string;
  excerpt: string;
  description: string;
  tech: string;
  year: string;
  role: string;
  timeline: string;
  contribution: string;
  accent: string;
  visual: string;
  status: "published" | "draft";
  linkLabel: string;
  linkUrl: string;
  images: string[];
}

const emptyForm: ProjectFormState = {
  title: "",
  category: "Web Development",
  excerpt: "",
  description: "",
  tech: "",
  year: String(new Date().getFullYear()),
  role: "",
  timeline: "",
  contribution: "",
  accent: "#526BFF",
  visual: "",
  status: "draft",
  linkLabel: "Live project",
  linkUrl: "",
  images: [],
};

function toForm(project: Project): ProjectFormState {
  return {
    title: project.title,
    category: project.category,
    excerpt: project.excerpt,
    description: project.description,
    tech: project.tech.join(", "),
    year: project.year,
    role: project.role,
    timeline: project.timeline,
    contribution: project.contribution,
    accent: project.accent,
    visual: visualStyleLabel(project.visual),
    status: project.status,
    linkLabel: project.links[0]?.label ?? "Live project",
    linkUrl: project.links[0]?.url ?? "",
    images: project.images ?? [],
  };
}

export function StudentProjectsPage() {
  useDocumentTitle("Manage projects");
  const { user } = useAuth();
  const { student, loading } = useStudentProfile(user?.username);
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectFormState>(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { data, loading: projectsLoading, reload } = useApiData(
    () => (student ? projectsApi.listForStudent(student.id) : Promise.resolve([])),
    `manage-projects-${student?.id ?? "none"}`,
  );

  const projects = data ?? [];
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesFilter = filter === "all" || project.status === filter;
      const matchesQuery =
        !term ||
        [project.title, project.category, project.excerpt, ...project.tech]
          .join(" ")
          .toLowerCase()
          .includes(term);
      return matchesFilter && matchesQuery;
    });
  }, [projects, query, filter]);

  if (loading || !student || projectsLoading) return <PageLoader label="Loading projects" />;

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (project: Project) => {
    setEditing(project);
    setForm(toForm(project));
    setFormError("");
    setModalOpen(true);
  };

  const set = <K extends keyof ProjectFormState>(key: K, value: ProjectFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (!form.title.trim() || !form.excerpt.trim() || !form.description.trim()) {
      setFormError("Title, short description, and full description are required.");
      return;
    }
    if (!form.tech.trim()) {
      setFormError("Add at least one technology or tool.");
      return;
    }
    if (form.linkUrl && !/^https?:\/\//.test(form.linkUrl)) {
      setFormError("Links must start with http:// or https://.");
      return;
    }

    const draft: ProjectDraft = {
      title: form.title.trim(),
      category: form.category.trim() || "Other",
      excerpt: form.excerpt.trim(),
      description: form.description.trim(),
      tech: form.tech
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      year: form.year.trim() || String(new Date().getFullYear()),
      role: form.role.trim() || "Student project",
      timeline: form.timeline.trim() || "2026",
      contribution: form.contribution.trim() || student.bio,
      links: form.linkUrl.trim()
        ? [{ label: form.linkLabel.trim() || "Project link", url: form.linkUrl.trim() }]
        : [],
      accent: form.accent,
      visual: form.visual.trim() || undefined,
      images: form.images.slice(0, MAX_PROJECT_IMAGES),
      status: form.status,
    };

    setSaving(true);
    try {
      if (editing) {
        await projectsApi.update(editing.id, draft);
        toast({ title: "Project updated", message: `${draft.title} has been saved.`, tone: "success" });
      } else {
        await projectsApi.create(student.id, draft);
        toast({
          title: "Project created",
          message:
            draft.status === "published"
              ? `${draft.title} is now visible on your public portfolio.`
              : `${draft.title} is saved as a draft.`,
          tone: "success",
        });
      }
      setModalOpen(false);
      reload();
    } catch (saveError) {
      toast({
        title: "Could not save project",
        message: saveError instanceof Error ? saveError.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (project: Project) => {
    const next = project.status === "published" ? "draft" : "published";
    try {
      await projectsApi.update(project.id, { status: next });
      reload();
      toast({
        title: next === "published" ? "Project published" : "Project moved to drafts",
        message: project.title,
        tone: "success",
      });
    } catch (toggleError) {
      toast({
        title: "Could not update project",
        message: toggleError instanceof Error ? toggleError.message : "Please try again.",
        tone: "error",
      });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await projectsApi.remove(deleteTarget.id);
      toast({ title: "Project deleted", message: deleteTarget.title, tone: "success" });
      setDeleteTarget(null);
      reload();
    } catch (deleteError) {
      toast({
        title: "Could not delete project",
        message: deleteError instanceof Error ? deleteError.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="Portfolio content"
        title="Projects, drafts, and proof."
        description="Add school work and personal projects. Publish when ready — you do not need approval."
        actions={
          <Button size="sm" onClick={openCreate} iconLeft={<Plus size={14} />}>
            New project
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total projects", value: projects.length },
          {
            label: "Published",
            value: projects.filter((project) => project.status === "published").length,
          },
          { label: "Drafts", value: projects.filter((project) => project.status === "draft").length },
        ].map((stat) => (
          <div key={stat.label} className="border border-line bg-paper p-4">
            <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
              {stat.label}
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-[-0.04em] text-ink">{stat.value}</p>
          </div>
        ))}
      </div>

      <Panel padded={false}>
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-2 border border-line bg-canvas px-3">
            <Search size={15} className="text-ink-faint" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search your projects…"
              className="h-9 w-full bg-transparent text-xs text-ink outline-none placeholder:text-ink-faint"
              aria-label="Search your projects"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {(["all", "published", "draft"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={cn(
                  "h-8 px-3 text-[0.6875rem] font-semibold capitalize transition",
                  filter === item
                    ? "bg-ink text-canvas"
                    : "border border-line bg-paper text-ink-soft hover:border-ink hover:text-ink",
                )}
              >
                {item === "all" ? "All" : item === "draft" ? "Drafts" : "Published"}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<FolderKanban size={20} />}
              title={projects.length === 0 ? "Your first project starts here" : "No projects match"}
              description={
                projects.length === 0
                  ? "Add a project with a title, a short story, and the tools you used. You can keep it as a draft while you work."
                  : "Try a different search term or switch the filter."
              }
              action={
                projects.length === 0 ? (
                  <Button onClick={openCreate} iconLeft={<Plus size={14} />}>
                    Add your first project
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setQuery("");
                      setFilter("all");
                    }}
                  >
                    Clear filters
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-line">
            {filtered.map((project) => (
              <div
                key={project.id}
                className="grid gap-4 p-4 transition hover:bg-canvas/60 sm:grid-cols-[7rem_1fr_auto] sm:items-center"
              >
                <Link
                  to={`/projects/${project.slug}`}
                  className="relative aspect-[16/10] overflow-hidden bg-navy"
                >
                  <ProjectCover project={project} />
                </Link>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-bold tracking-[-0.02em] text-ink">
                      {project.title}
                    </p>
                    <Badge tone={project.status === "published" ? "green" : "outline"}>
                      {project.status}
                    </Badge>
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-ink-soft">{project.excerpt}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.5rem] uppercase tracking-[0.1em] text-ink-faint">
                    <span>{project.category}</span>
                    <span>· {project.year}</span>
                    <span>· Updated {formatDate(project.updatedAt)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void toggleStatus(project)}
                    className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-electric hover:text-electric"
                    aria-label={project.status === "published" ? "Unpublish project" : "Publish project"}
                    title={project.status === "published" ? "Unpublish" : "Publish"}
                  >
                    {project.status === "published" ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(project)}
                    className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-electric hover:text-electric"
                    aria-label={`Edit ${project.title}`}
                    title="Edit project"
                  >
                    <Pencil size={14} />
                  </button>
                  <Link
                    to={`/projects/${project.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-ink hover:text-ink"
                    aria-label={`Open ${project.title}`}
                    title="Open project page"
                  >
                    <ArrowUpRight size={14} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(project)}
                    className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-signal hover:text-signal"
                    aria-label={`Delete ${project.title}`}
                    title="Delete project"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <p className="text-[0.6875rem] leading-relaxed text-ink-faint">
        Mock data note: project changes persist in this browser and are stored through the
        <code className="mx-1">projectsApi</code> service. When the backend is available, the same
        calls map to <code>POST /projects</code>, <code>PATCH /projects/:id</code>, and{" "}
        <code>DELETE /projects/:id</code>.
      </p>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit project" : "New project"}
        description="Explain what you built, the tools you used, and your specific contribution."
        size="lg"
      >
        <form onSubmit={save} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Project title" htmlFor="project-title" required>
              <Input
                id="project-title"
                value={form.title}
                onChange={(event) => set("title", event.target.value)}
                placeholder="Nusa"
              />
            </Field>
            <Field label="Category" htmlFor="project-category">
              <TagInput
                id="project-category"
                single
                label="Category"
                value={form.category ? [form.category] : []}
                onChange={(next) => set("category", next[0] ?? "")}
                suggestions={PROJECT_CATEGORY_SUGGESTIONS}
                placeholder="Choose or type a category"
                hint="Pick a suggestion or type your own."
              />
            </Field>
            <Field label="Year" htmlFor="project-year">
              <Input
                id="project-year"
                value={form.year}
                onChange={(event) => set("year", event.target.value)}
              />
            </Field>
            <Field label="Your role" htmlFor="project-role">
              <Input
                id="project-role"
                value={form.role}
                onChange={(event) => set("role", event.target.value)}
                placeholder="Frontend & product design"
              />
            </Field>
            <Field label="Timeline" htmlFor="project-timeline">
              <Input
                id="project-timeline"
                value={form.timeline}
                onChange={(event) => set("timeline", event.target.value)}
                placeholder="4 months · Jan — Apr 2026"
              />
            </Field>
            <Field label="Visual style" htmlFor="project-visual">
              <TagInput
                id="project-visual"
                single
                label="Visual style"
                value={form.visual ? [form.visual] : []}
                onChange={(next) => set("visual", next[0] ?? "")}
                suggestions={VISUAL_STYLE_SUGGESTIONS}
                placeholder="Optional — choose or type a style"
                hint="Optional. Only used when a project has no cover image."
              />
            </Field>
          </div>

          <div className="space-y-4 border border-line bg-canvas/50 p-4">
            <div>
              <p className="text-[0.8125rem] font-semibold text-ink">Project images</p>
              <p className="mt-1 text-[0.6875rem] leading-relaxed text-ink-faint">
                The cover appears on cards and at the top of the project page. Add up to{" "}
                {MAX_PROJECT_IMAGES} images in total.
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink-faint">
                Cover image
              </p>
              <ImageUpload
                bucket="project-images"
              label="Cover image"
                value={form.images[0] ?? ""}
                onChange={(value) =>
                  set(
                    "images",
                    value ? [value, ...form.images.slice(1)] : form.images.slice(1),
                  )
                }
                onError={(message) => setFormError(message)}
                hint="Recommended 16:10. PNG, JPG or WEBP."
              />
            </div>
            <div className="space-y-2">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink-faint">
                Gallery
              </p>
              <MultiImageUpload
                bucket="project-images"
              label="Gallery"
                values={form.images.slice(1)}
                onChange={(gallery) => {
                  const cover = form.images[0];
                  set("images", cover ? [cover, ...gallery] : gallery);
                }}
                max={MAX_PROJECT_IMAGES - 1}
                hint={`Up to ${MAX_PROJECT_IMAGES - 1} extra images. Re-order with the arrows.`}
                onError={(message) => setFormError(message)}
              />
            </div>
          </div>

          <Field label="Short description" htmlFor="project-excerpt" required hint="One or two sentences">
            <Textarea
              id="project-excerpt"
              value={form.excerpt}
              onChange={(event) => set("excerpt", event.target.value)}
              rows={2}
              placeholder="What is it, and who is it for?"
            />
          </Field>

          <Field label="Full description" htmlFor="project-description" required>
            <Textarea
              id="project-description"
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
              rows={4}
              placeholder="The problem, the process, and what you learned."
            />
          </Field>

          <Field
            label="Your contribution"
            htmlFor="project-contribution"
            hint="Especially important for team projects"
          >
            <Textarea
              id="project-contribution"
              value={form.contribution}
              onChange={(event) => set("contribution", event.target.value)}
              rows={3}
              placeholder="Explain what you personally designed, built, or researched."
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Technologies" htmlFor="project-tech" required hint="Separate with commas">
              <Input
                id="project-tech"
                value={form.tech}
                onChange={(event) => set("tech", event.target.value)}
                placeholder="React, TypeScript, Supabase"
              />
            </Field>
            <Field label="Accent colour" htmlFor="project-accent">
              <div className="flex gap-2">
                <input
                  id="project-accent"
                  type="color"
                  value={form.accent}
                  onChange={(event) => set("accent", event.target.value)}
                  className="h-11 w-14 shrink-0 cursor-pointer border border-line bg-white p-1"
                />
                <Input
                  value={form.accent}
                  onChange={(event) => set("accent", event.target.value)}
                  aria-label="Accent colour hex value"
                />
              </div>
            </Field>
            <Field label="Link label" htmlFor="project-link-label">
              <Input
                id="project-link-label"
                value={form.linkLabel}
                onChange={(event) => set("linkLabel", event.target.value)}
              />
            </Field>
            <Field label="Link URL" htmlFor="project-link">
              <Input
                id="project-link"
                value={form.linkUrl}
                onChange={(event) => set("linkUrl", event.target.value)}
                placeholder="https://"
              />
            </Field>
            <Field label="Visibility" htmlFor="project-status" className="sm:col-span-2">
              <Select
                id="project-status"
                value={form.status}
                onChange={(event) => set("status", event.target.value as "published" | "draft")}
              >
                <option value="draft">Draft — only visible in the dashboard</option>
                <option value="published">Published — visible on my public portfolio</option>
              </Select>
            </Field>
          </div>

          {formError && (
            <p className="text-xs font-medium text-signal" role="alert">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div className="flex items-center gap-2">
              <span className="size-3 border border-black/10" style={{ backgroundColor: form.accent }} />
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-ink-faint">
                Accent preview
              </span>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {editing ? "Save project" : "Create project"}
              </Button>
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete project?"
        description="This removes the project from your portfolio. It cannot be undone in this prototype."
        size="sm"
      >
        <p className="text-sm leading-relaxed text-ink-soft">
          You are about to delete <strong className="font-semibold text-ink">{deleteTarget?.title}</strong>.
          If you only want to hide it, unpublish it instead.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
            Keep project
          </Button>
          <Button variant="danger" loading={deleting} onClick={() => void confirmDelete()}>
            Delete permanently
          </Button>
        </div>
      </Modal>
    </div>
  );
}
