import { useState } from "react";
import type { Project } from "../../types";
import { visualKindFor } from "../../config/taxonomy";
import { cn } from "../../utils/format";
import { ProjectVisual } from "./ProjectVisual";

interface ProjectCoverProps {
  project: Project;
  className?: string;
  imgClassName?: string;
  loading?: "lazy" | "eager";
}

/**
 * Shows the uploaded cover image when there is one, otherwise falls back to the
 * procedural illustration. A broken upload also falls back instead of leaving
 * an empty frame.
 */
export function ProjectCover({
  project,
  className,
  imgClassName,
  loading = "lazy",
}: ProjectCoverProps) {
  const cover = project.images?.[0];
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (cover && cover !== failedSrc) {
    return (
      <img
        src={cover}
        alt=""
        loading={loading}
        className={cn("h-full w-full object-cover", imgClassName, className)}
        onError={() => setFailedSrc(cover)}
      />
    );
  }

  return (
    <ProjectVisual
      kind={visualKindFor(project.visual, project.category)}
      accent={project.accent}
      title={project.title}
      className={className}
    />
  );
}
