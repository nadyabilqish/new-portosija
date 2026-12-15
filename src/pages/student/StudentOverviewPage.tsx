import {
  ArrowRight,
  ArrowUpRight,
  CircleCheck,
  CircleDashed,
  Eye,
  FolderKanban,
  ListChecks,
  Palette,
  Plus,
  Sparkles,
  UserRound,
  Wrench,
} from "lucide-react";
import { Link } from "react-router";
import { ProjectListItem } from "../../components/project/ProjectCard";
import {
  CompletionRing,
  DashboardHeader,
  MiniStatus,
  Panel,
  StatCard,
} from "../../components/dashboard/ui";
import { Avatar } from "../../components/common/Avatar";
import { LinkButton } from "../../components/common/Button";
import { PageLoader } from "../../components/common/Spinner";
import { useAuth } from "../../context/AuthContext";
import { useApiData } from "../../hooks/useApiData";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useStudentProfile } from "../../hooks/useStudentProfile";
import { projectsApi } from "../../services/api";

export function StudentOverviewPage() {
  useDocumentTitle("Student overview");
  const { user } = useAuth();
  const { student, loading } = useStudentProfile(user?.username);
  const { data: projectsData, loading: projectsLoading } = useApiData(
    () => (student ? projectsApi.listForStudent(student.id) : Promise.resolve([])),
    `overview-projects-${student?.id ?? "none"}`,
  );

  if (loading || !student) return <PageLoader label="Loading your workspace" />;

  const projects = projectsData ?? [];
  const checks = [
    { label: "Profile photo added", done: Boolean(student.avatar), to: "/dashboard/profile" },
    { label: "Tagline written", done: student.tagline.length > 10, to: "/dashboard/profile" },
    { label: "About section filled", done: student.bio.length > 80, to: "/dashboard/profile" },
    { label: "At least 3 skills", done: student.skills.length >= 3, to: "/dashboard/skills" },
    { label: "First project added", done: projects.length > 0, to: "/dashboard/projects" },
    { label: "Experience added", done: student.experience.length > 0, to: "/dashboard/experience" },
    {
      label: "Achievement added",
      done: student.achievements.length > 0,
      to: "/dashboard/achievements",
    },
    { label: "Portfolio published", done: student.published, to: "/dashboard/visibility" },
  ];
  const completed = checks.filter((check) => check.done).length;
  const completion = Math.round((completed / checks.length) * 100);
  const nextCheck = checks.find((check) => !check.done);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow={`${student.className} · ${student.cohort}`}
        title={
          <>
            {greeting}, {student.name.split(" ")[0]}.
          </>
        }
        description={
          student.published
            ? "Your portfolio is live in the directory. Keep it fresh and tell the next part of your story."
            : "Your portfolio is currently a private draft. Finish the essentials, then publish when you are ready."
        }
        actions={
          <>
            <LinkButton
              to="/dashboard/editor"
              size="sm"
              variant="outline"
              iconLeft={<Palette size={14} />}
            >
              Open editor
            </LinkButton>
            <LinkButton
              to={`/u/${student.username}?preview=1`}
              external
              size="sm"
              iconRight={<ArrowUpRight size={13} />}
            >
              View portfolio
            </LinkButton>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <MiniStatus tone={student.published ? "green" : "amber"}>
          {student.published ? "Portfolio published" : "Private draft"}
        </MiniStatus>
        <span className="text-[0.6875rem] text-ink-faint">
          {student.published
            ? `Publicly listed at /u/${student.username}`
            : "Only you and administrators can preview this page"}
        </span>
        <span className="hidden h-3 w-px bg-line sm:block" />
        <Link
          to="/dashboard/visibility"
          className="text-[0.6875rem] font-semibold text-electric-dark transition hover:text-ink"
        >
          Visibility settings →
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Projects"
          value={projects.length}
          meta={`${projects.filter((project) => project.status === "published").length} published`}
          icon={<FolderKanban size={15} />}
        />
        <StatCard label="Skills" value={student.skills.length} meta="Across your practice" icon={<Wrench size={15} />} />
        <StatCard
          label="Achievements"
          value={student.achievements.length}
          meta="Awards and recognition"
          icon={<Sparkles size={15} />}
        />
        <StatCard
          label="Profile completion"
          value={`${completion}%`}
          meta={`${completed} of ${checks.length} steps complete`}
          icon={<UserRound size={15} />}
          accent
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <Panel
          className="xl:col-span-8"
          title="Portfolio readiness"
          description="The essentials a recruiter or visitor looks for first."
          action={
            nextCheck ? (
              <Link
                to={nextCheck.to}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric-dark transition hover:text-ink"
              >
                Next: {nextCheck.label} <ArrowRight size={13} />
              </Link>
            ) : (
              <MiniStatus tone="green">Everything complete</MiniStatus>
            )
          }
        >
          <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
            <div className="flex justify-center sm:justify-start">
              <CompletionRing value={completion} size={112} />
            </div>
            <ul className="grid gap-x-6 gap-y-0 sm:grid-cols-2">
              {checks.map((check) => (
                <li key={check.label} className="flex items-center gap-2.5 border-b border-line py-2.5">
                  {check.done ? (
                    <CircleCheck size={15} className="shrink-0 text-emerald-600" />
                  ) : (
                    <CircleDashed size={15} className="shrink-0 text-ink-faint" />
                  )}
                  <Link
                    to={check.to}
                    className={
                      check.done
                        ? "text-xs text-ink-faint line-through decoration-line"
                        : "text-xs font-medium text-ink transition hover:text-electric"
                    }
                  >
                    {check.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="text-[0.6875rem] text-ink-faint">
              You control the story. Publish updates independently — no approval required.
            </p>
            <Link
              to="/dashboard/profile"
              className="text-xs font-semibold text-ink transition hover:text-electric"
            >
              Complete profile →
            </Link>
          </div>
        </Panel>

        <Panel className="xl:col-span-4" title="Your public card" description="How you appear in the directory.">
          <div className="overflow-hidden border border-line bg-canvas">
            <div
              className="relative h-24"
              style={{
                background: `linear-gradient(135deg, ${student.theme.accent} 0%, #0A1020 100%)`,
              }}
            >
              <div className="absolute inset-0 grid-lines-dark opacity-40" />
              <span className="absolute right-3 top-3 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-white/60">
                8th gen
              </span>
            </div>
            <div className="-mt-7 px-4 pb-4">
              <Avatar
                src={student.avatar}
                name={student.name}
                className="size-14 ring-4 ring-canvas"
              />
              <p className="mt-3 text-base font-bold tracking-[-0.02em] text-ink">{student.name}</p>
              <p className="mt-1 line-clamp-2 text-[0.6875rem] leading-relaxed text-ink-soft">
                {student.tagline}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {student.skills.slice(0, 3).map((skill) => (
                  <span
                    key={skill}
                    className="border border-line bg-paper px-2 py-0.5 text-[0.5625rem] text-ink-soft"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <LinkButton
              to={`/u/${student.username}?preview=1`}
              external
              variant="outline"
              size="sm"
            >
              Preview
            </LinkButton>
            <LinkButton to="/dashboard/editor" size="sm" iconLeft={<Palette size={13} />}>
              Edit design
            </LinkButton>
          </div>
        </Panel>

        <Panel
          className="xl:col-span-7"
          title="Recent projects"
          description="Your latest work, drafts included."
          action={
            <LinkButton
              to="/dashboard/projects"
              variant="ghost"
              size="sm"
              iconLeft={<Plus size={13} />}
            >
              New project
            </LinkButton>
          }
          padded={false}
        >
          {projectsLoading ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((row) => (
                <div key={row} className="h-14 animate-pulse bg-mist" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-10 text-center">
              <span className="grid size-10 place-items-center rounded-full bg-mist text-ink-faint">
                <FolderKanban size={17} />
              </span>
              <p className="mt-4 text-sm font-semibold text-ink">No projects yet</p>
              <p className="mt-1 max-w-xs text-xs text-ink-faint">
                Add your first project to start building your public portfolio.
              </p>
              <LinkButton to="/dashboard/projects" size="sm" className="mt-4" iconLeft={<Plus size={13} />}>
                Add project
              </LinkButton>
            </div>
          ) : (
            <div className="px-5 pb-2">
              {projects.slice(0, 3).map((project) => (
                <ProjectListItem key={project.id} project={project} />
              ))}
            </div>
          )}
          {projects.length > 0 && (
            <div className="border-t border-line px-5 py-3">
              <Link
                to="/dashboard/projects"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink transition hover:text-electric"
              >
                Manage all projects <ArrowRight size={12} />
              </Link>
            </div>
          )}
        </Panel>

        <Panel className="xl:col-span-5" title="Keep moving" description="Shortcuts to finish the next layer.">
          <ul className="space-y-0">
            {[
              {
                icon: UserRound,
                label: "Polish your profile",
                meta: "Tagline, bio, social links",
                to: "/dashboard/profile",
              },
              {
                icon: Wrench,
                label: "Update your skills",
                meta: "Show what you can do",
                to: "/dashboard/skills",
              },
              {
                icon: ListChecks,
                label: "Review your experience",
                meta: "Roles, projects, periods",
                to: "/dashboard/experience",
              },
              {
                icon: Eye,
                label: "Check your visibility",
                meta: student.published ? "Published to directory" : "Currently private",
                to: "/dashboard/visibility",
              },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <li key={action.label}>
                  <Link
                    to={action.to}
                    className="group flex items-center gap-3 border-b border-line py-3 last:border-b-0"
                  >
                    <span className="grid size-8 place-items-center border border-line bg-canvas text-ink-soft transition group-hover:border-electric group-hover:text-electric">
                      <Icon size={14} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-ink">{action.label}</span>
                      <span className="block text-[0.625rem] text-ink-faint">{action.meta}</span>
                    </span>
                    <ArrowUpRight size={13} className="text-ink-faint transition group-hover:text-electric" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
