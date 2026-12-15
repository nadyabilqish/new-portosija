import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { getProjectCreators } from "../../data/mockData";
import type { Project } from "../../types";
import { cn } from "../../utils/format";
import { Avatar } from "../common/Avatar";
import { Badge } from "../common/Badge";
import { visualStyleLabel } from "../../config/taxonomy";
import { ProjectCover } from "./ProjectCover";

interface ProjectCardProps {
  project: Project;
  className?: string;
  size?: "large" | "default" | "compact";
  aspect?: string;
  index?: number;
}

export function ProjectCard({
  project,
  className,
  size = "default",
  aspect,
  index,
}: ProjectCardProps) {
  const creators = getProjectCreators(project);
  const creatorLabel =
    creators.length === 0
      ? project.teamName ?? "Student work"
      : creators.length <= 2
        ? creators.map((creator) => creator.name).join(" & ")
        : `${creators[0].name} +${creators.length - 1}`;
  const aspectClass =
    aspect ?? (size === "large" ? "aspect-[16/11]" : size === "compact" ? "aspect-[16/10]" : "aspect-[4/3]");

  return (
    <article className={cn("group", className)}>
      <Link to={`/projects/${project.slug}`} className="block focus-visible:outline-offset-4">
        <div className={cn("relative overflow-hidden bg-navy", aspectClass)}>
          <div className="absolute inset-0 transition-transform duration-[1.1s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.025]">
            <ProjectCover project={project} />
          </div>
          <div className="absolute inset-0 bg-navy/0 transition-colors duration-500 group-hover:bg-navy/10" />
          <div className="absolute left-4 top-4 flex items-center gap-2">
            <span className="bg-paper/95 px-2.5 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink shadow-sm backdrop-blur">
              {project.category}
            </span>
            {index !== undefined && (
              <span className="bg-navy/60 px-2 py-1 font-mono text-[0.5625rem] text-white/70 backdrop-blur">
                {String(index + 1).padStart(2, "0")}
              </span>
            )}
          </div>
          <span className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-paper/95 text-ink shadow-sm transition-all duration-500 group-hover:bg-electric group-hover:text-white">
            <ArrowUpRight size={16} />
          </span>
        </div>

        <div className="pt-5">
          <div className="flex items-start justify-between gap-4">
            <h3
              className={cn(
                "line-clamp-1 font-bold tracking-[-0.04em] text-ink transition-colors duration-300 group-hover:text-electric",
                size === "large" ? "text-[2rem] leading-none sm:text-[2.5rem]" : "text-2xl leading-none",
              )}
            >
              {project.title}
            </h3>
            <span className="mt-1 shrink-0 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-ink-faint">
              {project.year}
            </span>
          </div>
          <p
            className={cn(
              "mt-3 line-clamp-2 max-w-xl leading-relaxed text-ink-soft",
              size === "large" ? "text-sm sm:text-[0.95rem]" : "text-[0.8125rem]",
            )}
          >
            {project.excerpt}
          </p>
          {project.visual && (
            <p className="mt-3 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
              Visual style · {visualStyleLabel(project.visual)}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
            <ul className="flex flex-wrap gap-x-3 gap-y-1">
              {project.tech.slice(0, size === "large" ? 4 : 3).map((tech) => (
                <li
                  key={tech}
                  className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-ink-faint"
                >
                  {tech}
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {creators.slice(0, 3).map((creator) => (
                  <Avatar
                    key={creator.id}
                    src={creator.avatar}
                    name={creator.name}
                    rounded
                    className="size-6 ring-2 ring-canvas"
                  />
                ))}
              </div>
              <span className="line-clamp-1 text-[0.6875rem] font-medium text-ink-soft">
                {creatorLabel}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function ProjectListItem({ project }: { project: Project }) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 border-b border-line py-4 transition sm:grid-cols-[6rem_1fr_auto]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-navy">
        <ProjectCover project={project} />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-sm font-bold tracking-[-0.02em] text-ink transition group-hover:text-electric">
            {project.title}
          </h3>
          <Badge tone="outline" className="hidden sm:inline-flex">
            {project.category}
          </Badge>
        </div>
        <p className="mt-1 line-clamp-1 text-xs text-ink-soft">{project.excerpt}</p>
      </div>
      <ArrowUpRight
        size={17}
        className="text-ink-faint transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-electric"
      />
    </Link>
  );
}
