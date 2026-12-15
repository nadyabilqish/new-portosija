import { useEffect, useState } from "react";
import { ArrowUpDown, FolderKanban, Search, X } from "lucide-react";
import { Button } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import { LoadingGrid } from "../../components/common/Spinner";
import { Reveal } from "../../components/common/Reveal";
import { ProjectCard } from "../../components/project/ProjectCard";
import { PROJECT_CATEGORY_SUGGESTIONS } from "../../config/taxonomy";
import { useApiData } from "../../hooks/useApiData";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { projectsApi } from "../../services/api";
import type { ProjectFilters } from "../../types";
import { cn, unique } from "../../utils/format";

export function ProjectsPage() {
  useDocumentTitle("Projects");

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<NonNullable<ProjectFilters["sort"]>>("newest");
  const [visible, setVisible] = useState(6);
  const debounced = useDebouncedValue(query, 300);
  const { data: allProjects } = useApiData(() => projectsApi.list(), "project-category-options");
  const categories = unique([
    ...PROJECT_CATEGORY_SUGGESTIONS,
    ...(allProjects ?? []).map((project) => project.category),
  ]).sort();

  const { data, loading, error, reload } = useApiData(
    () => projectsApi.list({ query: debounced, category, sort }),
    `${debounced}|${category}|${sort}`,
  );

  useEffect(() => {
    setVisible(6);
  }, [debounced, category, sort]);

  const results = data ?? [];
  const shown = results.slice(0, visible);
  const hasFilters = Boolean(query || category);

  return (
    <>
      <section className="border-b border-line">
        <div className="container-wide pb-10 pt-12 sm:pt-16">
          <p className="label flex items-center gap-3 text-ink-faint">
            <span className="text-electric-dark">The work</span>
            <span className="h-px w-8 bg-ink/20" />
            School &amp; personal projects
          </p>
          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="display-lg text-ink">
                Work that left
                <br />
                the <span className="serif-accent text-electric">classroom.</span>
              </h1>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-ink-soft lg:col-span-4 lg:justify-self-end">
              Products, prototypes, networks, films, and experiments made by SIJA students —
              individually and in teams. Every project explains who did what.
            </p>
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-line pt-6 lg:flex-row lg:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3 border-b border-ink/25 pb-2 transition focus-within:border-electric">
              <Search size={18} className="shrink-0 text-ink-faint" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search projects, technologies, categories…"
                className="w-full bg-transparent py-2 text-lg font-medium tracking-[-0.02em] text-ink outline-none placeholder:text-ink-faint/70"
                aria-label="Search projects"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="grid size-7 place-items-center text-ink-faint transition hover:text-ink"
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>
            <label className="flex shrink-0 items-center gap-2 border border-line bg-paper px-3">
              <ArrowUpDown size={14} className="text-ink-faint" />
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-ink-faint">
                Sort
              </span>
              <select
                value={sort}
                onChange={(event) =>
                  setSort(event.target.value as NonNullable<ProjectFilters["sort"]>)
                }
                className="h-10 cursor-pointer bg-transparent pr-2 text-xs font-semibold text-ink outline-none"
                aria-label="Sort projects"
              >
                <option value="newest">Newest first</option>
                <option value="title">Title A–Z</option>
              </select>
            </label>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-1 no-scrollbar" role="group" aria-label="Filter by category">
            <button
              type="button"
              onClick={() => setCategory("")}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                category === ""
                  ? "border-ink bg-ink text-canvas"
                  : "border-line text-ink-soft hover:border-ink hover:text-ink",
              )}
            >
              All projects
            </button>
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(category === item ? "" : item)}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  category === item
                    ? "border-ink bg-ink text-canvas"
                    : "border-line text-ink-soft hover:border-ink hover:text-ink",
                )}
                aria-pressed={category === item}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="container-wide py-12 sm:py-16">
        <h2 className="sr-only">Project results</h2>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
          <p className="text-sm font-semibold text-ink">
            {loading ? "Loading projects" : `${results.length} projects`}
          </p>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
              Editorial index
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("");
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-signal transition hover:opacity-70"
              >
                <X size={12} /> Clear
              </button>
            )}
          </div>
        </div>

        <div className="mt-10">
          {loading ? (
            <LoadingGrid count={4} />
          ) : error ? (
            <EmptyState
              title="Projects could not be loaded"
              description={error}
              action={
                <Button onClick={reload} variant="outline">
                  Try again
                </Button>
              }
            />
          ) : results.length === 0 ? (
            <EmptyState
              icon={<FolderKanban size={20} />}
              title="No projects in this view"
              description="Try another category or search term. New student work is added as portfolios are updated."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    setCategory("");
                  }}
                >
                  Show all projects
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-x-8 gap-y-16 md:grid-cols-2 lg:gap-x-12">
                {shown.map((project, index) => (
                  <Reveal key={project.id} delay={(index % 2) * 70}>
                    <ProjectCard
                      project={project}
                      index={index}
                      aspect={index % 4 === 0 || index % 4 === 3 ? "aspect-[16/11]" : "aspect-[4/3]"}
                    />
                  </Reveal>
                ))}
              </div>
              <div className="mt-14 flex flex-col items-center gap-4 border-t border-line pt-8">
                <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-ink-faint">
                  Showing {shown.length} of {results.length} projects
                </p>
                {visible < results.length ? (
                  <Button variant="outline" onClick={() => setVisible((current) => current + 4)}>
                    Load more projects
                  </Button>
                ) : (
                  <p className="max-w-md text-center text-xs leading-relaxed text-ink-faint">
                    Project data is served through the mock API layer and is ready to be
                    replaced by the backend contract documented in <code>docs/API.md</code>.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
