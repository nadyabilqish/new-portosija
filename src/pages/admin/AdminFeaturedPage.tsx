import { useMemo, useState } from "react";
import { ArrowUpRight, Search, Star, StarOff, Users } from "lucide-react";
import { Link } from "react-router";
import { DashboardHeader, MiniStatus, Panel, StatCard } from "../../components/dashboard/ui";
import { Avatar } from "../../components/common/Avatar";
import { Button } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import { PageLoader } from "../../components/common/Spinner";
import { useToast } from "../../components/common/Toast";
import { ProjectVisual } from "../../components/project/ProjectVisual";
import { visualKindFor } from "../../config/taxonomy";
import { useApiData } from "../../hooks/useApiData";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { projectsApi, studentsApi } from "../../services/api";
import { cn } from "../../utils/format";

type Tab = "projects" | "students";

export function AdminFeaturedPage() {
  useDocumentTitle("Featured content");
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("projects");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const {
    data: projects,
    loading: projectsLoading,
    reload: reloadProjects,
  } = useApiData(() => projectsApi.listAll(), "admin-featured-projects");
  const {
    data: students,
    loading: studentsLoading,
  } = useApiData(() => studentsApi.listAll(), "admin-featured-students-all");
  const { data: featuredStudents, reload: reloadFeaturedStudents } = useApiData(
    () => studentsApi.listFeatured(),
    "admin-featured-student-ids",
  );

  const featuredStudentIds = useMemo(
    () => new Set((featuredStudents ?? []).map((student) => student.id)),
    [featuredStudents],
  );

  if (projectsLoading || studentsLoading) {
    return <PageLoader label="Loading featured content" />;
  }

  const allProjects = projects ?? [];
  const allStudents = students ?? [];
  const featuredProjects = allProjects.filter((project) => project.featured);
  const term = query.trim().toLowerCase();

  const filteredProjects = allProjects.filter(
    (project) =>
      !term ||
      [project.title, project.category, project.teamName ?? "", ...project.tech]
        .join(" ")
        .toLowerCase()
        .includes(term),
  );
  const filteredStudents = allStudents.filter(
    (student) =>
      !term ||
      [student.name, student.areasOfInterest.join(" "), student.username].join(" ").toLowerCase().includes(term),
  );

  const toggleProject = async (id: string, featured: boolean, title: string) => {
    setBusyId(id);
    try {
      await projectsApi.setFeatured(id, featured);
      reloadProjects();
      toast({
        title: featured ? "Project featured" : "Project removed from featured",
        message: title,
        tone: "success",
      });
    } catch (error) {
      toast({
        title: "Could not update project",
        message: error instanceof Error ? error.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  const toggleStudent = async (id: string, featured: boolean, name: string) => {
    setBusyId(id);
    try {
      await studentsApi.setFeatured(id, featured);
      reloadFeaturedStudents();
      toast({
        title: featured ? "Student featured" : "Student removed from featured",
        message: name,
        tone: "success",
      });
    } catch (error) {
      toast({
        title: "Could not update student",
        message: error instanceof Error ? error.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="Management"
        title="Curate the front page."
        description="Featured projects and students appear on the homepage. Keep the selection small, current, and varied across disciplines."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Featured projects"
          value={featuredProjects.length}
          meta="Shown in the homepage index"
          icon={<Star size={14} />}
          accent
        />
        <StatCard
          label="Featured students"
          value={featuredStudentIds.size}
          meta="Shown in the generation strip"
          icon={<Users size={14} />}
        />
        <StatCard
          label="Eligible projects"
          value={allProjects.filter((project) => project.status === "published").length}
          meta="Published projects only"
          icon={<StarOff size={14} />}
        />
      </div>

      <div className="flex flex-col gap-3 border border-line bg-paper p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1">
          {(
            [
              ["projects", "Projects"],
              ["students", "Students"],
            ] as Array<[Tab, string]>
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setTab(value);
                setQuery("");
              }}
              className={cn(
                "h-8 px-3 text-[0.6875rem] font-semibold transition",
                tab === value
                  ? "bg-ink text-canvas"
                  : "border border-line bg-canvas text-ink-soft hover:border-ink hover:text-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 border border-line bg-canvas px-3 sm:max-w-sm">
          <Search size={14} className="text-ink-faint" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tab === "projects" ? "Search projects…" : "Search students…"}
            className="h-8 w-full bg-transparent text-xs text-ink outline-none placeholder:text-ink-faint"
            aria-label={tab === "projects" ? "Search projects" : "Search students"}
          />
        </div>
      </div>

      {tab === "students" && (featuredStudents?.length ?? 0) > 0 && (
  <Panel title="Spotlight order">
    <ol className="space-y-2">
      {featuredStudents?.map((student, index) => (
        <li key={student.id} className="flex flex-wrap items-center gap-2">
          <span>{index + 1}. {student.name}</span>
          {([-1, 1] as const).map((direction) => (
            <Button
              key={direction}
              type="button"
              variant="outline"
              size="sm"
              aria-label={`${direction === -1 ? "Move up" : "Move down"} ${student.name}`}
              disabled={busyId !== null || index + direction < 0 || index + direction >= featuredStudents.length}
              onClick={async () => {
                setBusyId(student.id);
                try {
                  await studentsApi.moveFeatured(student.id, direction);
                  reloadFeaturedStudents();
                } catch (error) {
                  toast({
                    title: "Could not change spotlight order",
                    message: error instanceof Error ? error.message : "Please try again.",
                    tone: "error",
                  });
                } finally {
                  setBusyId(null);
                }
              }}
            >
              {direction === -1 ? "↑" : "↓"}
            </Button>
          ))}
        </li>
      ))}
    </ol>
  </Panel>
)}

      {tab === "projects" ? (
        <Panel padded={false} title="Project features" description="Only published projects can appear publicly.">
          {filteredProjects.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<Star size={20} />}
                title="No projects match"
                description="Try another search term."
              />
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {filteredProjects.map((project) => (
                <li
                  key={project.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-navy sm:w-28">
                    <ProjectVisual
                      kind={visualKindFor(project.visual, project.category)}
                      accent={project.accent}
                      title={project.title}
                    />
                  </div>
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
                      {project.category} · {project.year} · {project.teamName ?? "Individual"}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Link
                      to={`/projects/${project.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-ink hover:text-ink"
                      aria-label={`Open ${project.title}`}
                    >
                      <ArrowUpRight size={14} />
                    </Link>
                    <Button
                      variant={project.featured ? "outline" : "primary"}
                      size="sm"
                      loading={busyId === project.id}
                      disabled={project.status !== "published"}
                      onClick={() =>
                        void toggleProject(project.id, !project.featured, project.title)
                      }
                      iconLeft={<Star size={12} fill={project.featured ? "currentColor" : "none"} />}
                    >
                      {project.featured ? "Unfeature" : "Feature"}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      ) : (
        <Panel padded={false} title="Student features" description="Featured students appear on the homepage.">
          {filteredStudents.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<Users size={20} />}
                title="No students match"
                description="Try another search term."
              />
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {filteredStudents.map((student) => {
                const isFeatured = featuredStudentIds.has(student.id);
                return (
                  <li
                    key={student.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <Avatar
                      src={student.avatar}
                      name={student.name}
                      className="size-16 shrink-0 sm:size-14"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-ink">{student.name}</p>
                        <MiniStatus tone={student.published ? "green" : "amber"}>
                          {student.published ? "public" : "private"}
                        </MiniStatus>
                        {isFeatured && (
                          <span className="inline-flex items-center gap-1 font-mono text-[0.5rem] uppercase tracking-[0.1em] text-electric-dark">
                            <Star size={10} fill="currentColor" /> Featured
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[0.6875rem] text-ink-soft">{student.tagline}</p>
                      <p className="mt-1.5 font-mono text-[0.5rem] uppercase tracking-[0.1em] text-ink-faint">
                        {student.areasOfInterest.join(" · ")} · {student.className}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Link
                        to={`/u/${student.username}${student.published ? "" : "?preview=1"}`}
                        target="_blank"
                        rel="noreferrer"
                        className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-ink hover:text-ink"
                        aria-label={`Open ${student.name}'s portfolio`}
                      >
                        <ArrowUpRight size={14} />
                      </Link>
                      <Button
                        variant={isFeatured ? "outline" : "primary"}
                        size="sm"
                        loading={busyId === student.id}
                        disabled={!student.published}
                        onClick={() => void toggleStudent(student.id, !isFeatured, student.name)}
                        iconLeft={<Star size={12} fill={isFeatured ? "currentColor" : "none"} />}
                      >
                        {isFeatured ? "Unfeature" : "Feature"}
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      )}

      <p className="text-[0.6875rem] leading-relaxed text-ink-faint">
        Featured content is stored separately from portfolio data, so a student can continue
        editing their page without losing a homepage placement. Only published work can be
        featured.
      </p>
    </div>
  );
}
