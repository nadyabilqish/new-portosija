import { ArrowLeft, ArrowUpRight, Calendar, Layers, UserRound } from "lucide-react";
import { Link, useParams } from "react-router";
import { Badge } from "../../components/common/Badge";
import { Avatar } from "../../components/common/Avatar";
import { LinkButton } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import { LikeButton } from "../../components/common/LikeButton";
import { PageLoader } from "../../components/common/Spinner";
import { ReportDialog } from "../../components/common/ReportDialog";
import { ProjectCard } from "../../components/project/ProjectCard";
import { ProjectCover } from "../../components/project/ProjectCover";
import { ProjectVisual } from "../../components/project/ProjectVisual";
import { visualStyleLabel } from "../../config/taxonomy";
import { useAuth } from "../../context/AuthContext";
import { useApiData } from "../../hooks/useApiData";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { getVisitorId } from "../../lib/visitor";
import { likesApi, projectsApi } from "../../services/api";
import type { Project } from "../../types";

function DetailBody({ project }: { project: Project }) {
  useDocumentTitle(project.title);
  const { user } = useAuth();
  const creators = project.creators ?? [];
  const { data: allProjects } = useApiData(() => projectsApi.list(), "detail-related");
  const { data: likeSummary } = useApiData(
    () => likesApi.summary({ projectIds: [project.id], userId: user?.id, visitorId: getVisitorId() }),
    `project-likes-${project.id}-${user?.id ?? "guest"}`,
  );
  const related = (allProjects ?? [])
    .filter((item) => item.id !== project.id && item.category === project.category)
    .slice(0, 2);

  return (
    <>
      <section className="container-wide pt-10 sm:pt-14">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-xs font-semibold text-ink-soft transition hover:text-electric"
        >
          <ArrowLeft size={14} /> All projects
        </Link>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="blue">{project.category}</Badge>
              <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-ink-faint">
                {project.year} · {project.teamName ?? "Student project"}
              </span>
            </div>
            <h1 className="mt-5 text-[clamp(3rem,8vw,7rem)] font-bold leading-[0.9] tracking-[-0.06em] text-ink">
              {project.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">
              {project.excerpt}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            {project.links.map((link) => (
              <LinkButton
                key={link.label}
                to={link.url}
                external
                variant="outline"
                iconRight={<ArrowUpRight size={14} />}
              >
                {link.label}
              </LinkButton>
            ))}
            {likeSummary && (
              <LikeButton
                itemType="project"
                itemId={project.id}
                count={likeSummary.projects[project.id] ?? 0}
                liked={likeSummary.likedProjects.includes(project.id)}
                label="Like project"
                className="h-11 px-4 text-xs"
              />
            )}
            <ReportDialog
              targetType="project"
              targetName={project.title}
              targetUrl={`/projects/${project.slug}`}
              className="inline-flex h-11 items-center gap-1.5 border border-line px-4 text-xs font-semibold text-ink-soft transition hover:border-signal hover:text-signal"
            />
          </div>
        </div>

        <div className="mt-10 aspect-[16/10] overflow-hidden bg-navy sm:aspect-[16/8]">
          <ProjectCover project={project} loading="eager" />
        </div>
      </section>

      <section className="container-wide py-14 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <aside className="lg:col-span-4 lg:order-2">
            <div className="lg:sticky lg:top-28">
              <div className="border-y border-line">
                <div className="grid grid-cols-2 gap-5 py-5">
                  <div>
                    <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
                      Role
                    </p>
                    <p className="mt-2 text-sm font-semibold text-ink">{project.role}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
                      Timeline
                    </p>
                    <p className="mt-2 text-sm font-semibold text-ink">{project.timeline}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
                      Technologies
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {project.tech.map((tech) => (
                        <li
                          key={tech}
                          className="border border-line px-2 py-1 text-[0.6875rem] font-medium text-ink-soft"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {project.visual && (
                    <div className="col-span-2">
                      <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
                        Visual style
                      </p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {visualStyleLabel(project.visual)}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-7">
                <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
                  Contributors
                </p>
                <div className="mt-4 space-y-1">
                  {creators.map((creator) => (
                    <Link
                      key={creator.id}
                      to={`/u/${creator.username}`}
                      className="group flex items-center gap-3 border-b border-line py-3 transition"
                    >
                      <Avatar
                        src={creator.avatar}
                        name={creator.name}
                        rounded
                        className="size-9"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink group-hover:text-electric">
                          {creator.name}
                        </p>
                        <p className="text-[0.6875rem] text-ink-faint">
                          {creator.areasOfInterest.join(" · ")}
                        </p>
                      </div>
                      <ArrowUpRight size={14} className="text-ink-faint" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-8 lg:order-1">
            <div className="max-w-3xl">
              <p className="label text-ink-faint">01 / Overview</p>
              <p className="mt-5 text-[1.05rem] leading-relaxed text-ink">
                {project.description}
              </p>

              <div className="mt-10 flex items-center gap-3 border-t border-line pt-6">
                <Layers size={16} className="text-electric" />
                <p className="label text-ink-faint">02 / Individual contribution</p>
              </div>
              <p className="mt-5 text-[0.95rem] leading-relaxed text-ink-soft">
                {project.contribution}
              </p>

              <div className="mt-10 grid gap-4 border-y border-line py-5 sm:grid-cols-3">
                <div className="flex items-center gap-2 text-xs text-ink-soft">
                  <UserRound size={14} className="text-electric" />
                  {creators.length} contributor{creators.length === 1 ? "" : "s"}
                </div>
                <div className="flex items-center gap-2 text-xs text-ink-soft">
                  <Layers size={14} className="text-electric" />
                  {project.category}
                </div>
                <div className="flex items-center gap-2 text-xs text-ink-soft">
                  <Calendar size={14} className="text-electric" />
                  {project.year}
                </div>
              </div>
            </div>

            <div className="mt-12">
              <p className="label text-ink-faint">03 / Project gallery</p>
              <div className="mt-5 space-y-5">
                {project.images && project.images.length > 1
                  ? project.images.slice(1).map((image, index) => (
                      <div
                        key={`${image.slice(0, 32)}-${index}`}
                        className="aspect-[16/9] overflow-hidden bg-navy"
                      >
                        <img
                          src={image}
                          alt={`${project.title} gallery image ${index + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))
                  : (project.gallery ?? []).map((kind, index) => (
                      <div
                        key={`${kind}-${index}`}
                        className="aspect-[16/9] overflow-hidden bg-navy"
                      >
                        <ProjectVisual kind={kind} accent={project.accent} title={project.title} />
                      </div>
                    ))}
              </div>
            </div>

            {project.links.length > 0 && (
              <div className="mt-10 flex flex-wrap gap-3">
                {project.links.map((link) => (
                  <LinkButton
                    key={link.label}
                    to={link.url}
                    external
                    variant="primary"
                    iconRight={<ArrowUpRight size={14} />}
                  >
                    {link.label}
                  </LinkButton>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line">
          <div className="container-wide py-16">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="label text-ink-faint">More in {project.category}</p>
                <h2 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-bold tracking-[-0.04em] text-ink">
                  Keep exploring.
                </h2>
              </div>
              <Link
                to="/projects"
                className="hidden items-center gap-2 text-sm font-semibold text-ink transition hover:text-electric sm:inline-flex"
              >
                All projects <ArrowUpRight size={15} />
              </Link>
            </div>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              {related.map((item) => (
                <ProjectCard key={item.id} project={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export function ProjectDetailPage() {
  const { slug = "" } = useParams();
  const { data: project, loading, error } = useApiData(
    () => projectsApi.getBySlug(slug),
    `project-${slug}`,
  );

  if (loading) return <PageLoader label="Loading project" />;

  if (error || !project) {
    return (
      <div className="container-x py-24">
        <EmptyState
          title="Project not found"
          description="This project may have been renamed or removed. Browse the full project index to find something else."
          action={
            <LinkButton to="/projects" variant="outline">
              Back to projects
            </LinkButton>
          }
        />
      </div>
    );
  }

  return <DetailBody project={project} />;
}
