import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  FolderKanban,
  Search,
  Star,
} from "lucide-react";
import { Link } from "react-router";
import { DashboardHeader, MiniStatus, Panel, StatCard } from "../../components/dashboard/ui";
import { Button } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import { PageLoader } from "../../components/common/Spinner";
import { useToast } from "../../components/common/Toast";
import { ProjectVisual } from "../../components/project/ProjectVisual";
import { visualKindFor } from "../../config/taxonomy";
import { useApiData } from "../../hooks/useApiData";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { projectsApi } from "../../services/api";
import type { Project, ProjectCategory } from "../../types";
import { cn, formatDate } from "../../utils/format";

type Filter = "all" | "published" | "draft" | "featured";

const categories: ProjectCategory[] = [
  "Web Development",
  "Mobile Applications",
  "UI/UX Design",
  "Networking",
  "Database Systems",
  "Multimedia",
];

export function AdminProjectsPage() {
  useDocumentTitle("Project monitor");
  const { toast } = useToast();
  const { data, loading, error, reload } = useApiData(
    () => projectsApi.listAll(),
    "admin-projects",
  );
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const projects = data ?? [];
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesQuery =
        !term ||
        [project.title, project.excerpt, project.category, project.teamName ?? "", ...project.tech]
          .join(" ")
          .toLowerCase()
          .includes(term);
      const matchesCategory = !category || project.category === category;
      const matchesFilter =
        filter === "all" ||
        (filter === "published" && project.status === "published") ||
        (filter === "draft" && project.status === "draft") ||
        (filter === "featured" && project.featured);
      return matchesQuery && matchesCategory && matchesFilter;
    });
  }, [projects, query, category, filter]);

  if (loading) return <PageLoader label="Loading projects" />;
  if (error) {
    return (
      <EmptyState
        title="Projects could not be loaded"
        description={error}
        action={
          <Button variant="outline" onClick={reload}>
            Try again
          </Button>
        }
      />
    );
  }

  const updateProject = async (project: Project, patch: Partial<Project>, message: string) => {
    setBusyId(project.id);
    try {
      await projectsApi.update(project.id, patch);
      reload();
      toast({ title: message, message: project.title, tone: "success" });
    } catch (updateError) {
      toast({
        title: "Could not update project",
        message: updateError instanceof Error ? updateError.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  const published = projects.filter((project) => project.status === "published").length;
  const featured = projects.filter((project) => project.featured).length;

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="Management"
        title="Project monitor."
        description="A cross-student view of every project record. Use it to moderate visibility and curate the homepage."
        actions={
          <Link
            to="/admin/featured"
            className="inline-flex h-9 items-center gap-1.5 border border-line bg-paper px-3.5 text-xs font-semibold text-ink transition hover:border-ink"
          >
            <Star size={13} /> Curate featured
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="All projects" value={projects.length} meta="Published and drafts" icon={<FolderKanban size={14} />} />
        <StatCard label="Published" value={published} meta={`${projects.length - published} drafts`} icon={<Eye size={14} />} />
        <StatCard label="Featured" value={featured} meta="Homepage selection" icon={<Star size={14} />} accent />
      </div>

      <Panel padded={false}>
        <div className="flex flex-col gap-3 border-b border-line p-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex min-w-0 flex-1 items-center gap-2 border border-line bg-canvas px-3">
              <Search size={15} className="text-ink-faint" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search title, team, technology…"
                className="h-9 w-full bg-transparent text-xs text-ink outline-none placeholder:text-ink-faint"
                aria-label="Search projects"
              />
            </div>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="h-9 border border-line bg-paper px-2.5 text-xs font-medium text-ink-soft outline-none transition focus:border-electric"
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-1">
            {(
              [
                ["all", "All"],
                ["published", "Published"],
                ["draft", "Drafts"],
                ["featured", "Featured"],
              ] as Array<[Filter, string]>
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={cn(
                  "h-8 px-2.5 text-[0.6875rem] font-semibold transition",
                  filter === value
                    ? "bg-ink text-canvas"
                    : "border border-line bg-paper text-ink-soft hover:border-ink hover:text-ink",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<FolderKanban size={20} />}
              title="No projects in this view"
              description="Try a different search term, category, or filter."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    setCategory("");
                    setFilter("all");
                  }}
                >
                  Reset filters
                </Button>
              }
            />
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {filtered.map((project) => (
              <li
                key={project.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4"
              >
                <Link
                  to={`/projects/${project.slug}`}
                  className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-navy sm:w-28"
                >
                  <ProjectVisual
                    kind={visualKindFor(project.visual, project.category)}
                    accent={project.accent}
                    title={project.title}
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-ink">{project.title}</p>
                    <MiniStatus tone={project.status === "published" ? "green" : "amber"}>
                      {project.status}
                    </MiniStatus>
                    {project.featured && (
                      <span className="inline-flex items-center gap-1 font-mono text-[0.5rem] uppercase tracking-[0.1em] text-electric-dark">
                        <Star size={10} fill="currentColor" /> Featured
                      </span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-1 text-[0.6875rem] text-ink-soft">
                    {project.excerpt}
                  </p>
                  <p className="mt-1.5 font-mono text-[0.5rem] uppercase tracking-[0.1em] text-ink-faint">
                    {project.category} · {project.year} · {project.creatorIds.length} creator
                    {project.creatorIds.length === 1 ? "" : "s"} · Updated{" "}
                    {formatDate(project.updatedAt)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      void updateProject(
                        project,
                        { status: project.status === "published" ? "draft" : "published" },
                        project.status === "published" ? "Project unpublished" : "Project published",
                      )
                    }
                    disabled={busyId === project.id}
                    className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-electric hover:text-electric disabled:opacity-50"
                    aria-label={
                      project.status === "published"
                        ? `Unpublish ${project.title}`
                        : `Publish ${project.title}`
                    }
                    title={project.status === "published" ? "Unpublish" : "Publish"}
                  >
                    {project.status === "published" ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void updateProject(
                        project,
                        { featured: !project.featured },
                        project.featured ? "Project unfeatured" : "Project featured",
                      )
                    }
                    disabled={busyId === project.id || project.status !== "published"}
                    className={cn(
                      "grid size-8 place-items-center border transition disabled:opacity-30",
                      project.featured
                        ? "border-electric bg-electric text-white"
                        : "border-line bg-paper text-ink-soft hover:border-electric hover:text-electric",
                    )}
                    aria-label={project.featured ? `Unfeature ${project.title}` : `Feature ${project.title}`}
                    title={project.featured ? "Unfeature" : "Feature"}
                  >
                    <Star size={14} fill={project.featured ? "currentColor" : "none"} />
                  </button>
                  <Link
                    to={`/projects/${project.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-ink hover:text-ink"
                    aria-label={`Open public page for ${project.title}`}
                    title="Open public page"
                  >
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="flex items-center justify-between border-t border-line px-4 py-3 text-[0.625rem] text-ink-faint">
          <span>
            Showing {filtered.length} of {projects.length} project records
          </span>
          <span className="font-mono uppercase tracking-[0.1em]">Admin view</span>
        </div>
      </Panel>
    </div>
  );
}
