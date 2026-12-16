import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpDown, Search, SlidersHorizontal, Users, X } from "lucide-react";
import { useSearchParams } from "react-router";
import { EmptyState } from "../../components/common/EmptyState";
import { Button } from "../../components/common/Button";
import { LoadingGrid } from "../../components/common/Spinner";
import { Reveal } from "../../components/common/Reveal";
import { TagInput } from "../../components/common/TagInput";
import { StudentCard } from "../../components/student/StudentCard";
import { AREA_OF_INTEREST_SUGGESTIONS } from "../../config/taxonomy";
import { useApiData } from "../../hooks/useApiData";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { studentsApi } from "../../services/api";
import type { StudentFilters } from "../../types";
import { unique } from "../../utils/format";

export function StudentsPage() {
  useDocumentTitle("Discover students");

  const { data: filterOptions } = useApiData(
    () => studentsApi.filterOptions(),
    "student-filter-options",
  );
  const allSkills = useMemo(() => filterOptions?.skills ?? [], [filterOptions]);
  const allAreas = useMemo(
    () => unique([...AREA_OF_INTEREST_SUGGESTIONS, ...(filterOptions?.areas ?? [])]).sort(),
    [filterOptions],
  );

  const [params, setParams] = useSearchParams();
  const shouldFocus = useRef(params.get("focus") === "search");
  const searchRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [areas, setAreas] = useState<string[]>(
    (params.get("areas") ?? "").split(",").filter(Boolean),
  );
  const [skill, setSkill] = useState(params.get("skill") ?? "");
  const [sort, setSort] = useState<NonNullable<StudentFilters["sort"]>>(
    (params.get("sort") as StudentFilters["sort"]) || "featured",
  );
  const [visible, setVisible] = useState(12);
  const debounced = useDebouncedValue(query, 300);
  const areasKey = areas.join(",");

  const { data, loading, error, reload } = useApiData(
    () =>
      studentsApi.list({
        query: debounced,
        areas,
        skill,
        sort,
      }),
    `${debounced}|${areasKey}|${skill}|${sort}`,
  );

  useEffect(() => {
    if (shouldFocus.current) {
      searchRef.current?.focus();
      shouldFocus.current = false;
    }
  }, []);

  useEffect(() => {
    setVisible(12);
  }, [debounced, areasKey, skill, sort]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (debounced) next.set("q", debounced);
    if (areasKey) next.set("areas", areasKey);
    if (skill) next.set("skill", skill);
    if (sort !== "featured") next.set("sort", sort);
    setParams(next, { replace: true });
  }, [debounced, areasKey, skill, sort, setParams]);

  const resetFilters = () => {
    setQuery("");
    setAreas([]);
    setSkill("");
    setSort("featured");
  };

  const hasFilters = Boolean(query || areas.length || skill);
  const results = data ?? [];
  const shown = results.slice(0, visible);

  return (
    <>
      <section className="border-b border-line">
        <div className="container-wide pb-10 pt-12 sm:pt-16">
          <p className="label flex items-center gap-3 text-ink-faint">
            <span className="text-electric-dark">The directory</span>
            <span className="h-px w-8 bg-ink/20" />
            8th generation · 2026
          </p>
          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="display-lg text-ink">
                Discover the
                <br />
                <span className="serif-accent text-electric">generation.</span>
              </h1>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-ink-soft lg:col-span-4 lg:justify-self-end">
              A searchable directory of designers, developers, network engineers, data
              thinkers, and storytellers. Open a profile to see the person behind the work.
            </p>
          </div>

          <div className="mt-10 border-t border-line pt-6">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="flex min-w-0 flex-1 items-center gap-3 border-b border-ink/25 pb-2 transition focus-within:border-electric">
                <Search size={19} className="shrink-0 text-ink-faint" />
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by name, skill, or area of interest…"
                  className="w-full bg-transparent py-2 text-lg font-medium tracking-[-0.02em] text-ink outline-none placeholder:text-ink-faint/70 sm:text-xl"
                  aria-label="Search students"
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
                    setSort(event.target.value as NonNullable<StudentFilters["sort"]>)
                  }
                  className="h-10 cursor-pointer bg-transparent pr-2 text-xs font-semibold text-ink outline-none"
                  aria-label="Sort students"
                >
                  <option value="featured">Featured</option>
                  <option value="name">Name A–Z</option>
                  <option value="area">Areas of interest</option>
                </select>
              </label>
            </div>

            <div className="mt-5" role="group" aria-label="Filter by areas of interest">
              <TagInput
                label="Areas of interest"
                value={areas}
                onChange={setAreas}
                suggestions={allAreas}
                max={8}
                placeholder="Type an area and press Enter"
                hint="Choose one or more, or add your own."
              />
            </div>
          </div>
        </div>
      </section>

      <section className="container-wide py-10 sm:py-12">
        <h2 className="sr-only">Student directory</h2>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <div className="flex items-baseline gap-3">
            <p className="text-sm font-semibold text-ink">
              {loading ? "Loading profiles" : `${results.length} profiles`}
            </p>
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
              Published portfolios
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-ink-faint sm:block">
              <SlidersHorizontal size={12} className="mr-1 inline" /> Filter
            </span>
            <select
              value={skill}
              onChange={(event) => setSkill(event.target.value)}
              className="h-9 border border-line bg-paper px-2.5 text-xs font-medium text-ink-soft outline-none transition focus:border-electric"
              aria-label="Filter by skill"
            >
              <option value="">All skills</option>
              {allSkills.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-signal transition hover:opacity-70"
              >
                <X size={12} /> Clear
              </button>
            )}
          </div>
        </div>

        <div className="mt-10">
          {loading ? (
            <LoadingGrid count={6} />
          ) : error ? (
            <EmptyState
              title="We could not load the directory"
              description={error}
              action={
                <Button onClick={reload} variant="outline">
                  Try again
                </Button>
              }
            />
          ) : results.length === 0 ? (
            <EmptyState
              icon={<Users size={20} />}
              title="No students match those filters"
              description="Try a different search term or clear the filters to see the full generation."
              action={
                <Button onClick={resetFilters} variant="outline">
                  Reset filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {shown.map((student, index) => (
                  <Reveal key={student.id} delay={(index % 3) * 60}>
                    <StudentCard student={student} index={index} />
                  </Reveal>
                ))}
              </div>

              <div className="mt-14 flex flex-col items-center gap-4 border-t border-line pt-8">
                <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-ink-faint">
                  Showing {shown.length} of {results.length} profiles
                </p>
                {visible < results.length ? (
                  <Button
                    variant="outline"
                    onClick={() => setVisible((current) => current + 12)}
                    iconRight={<span aria-hidden="true">↓</span>}
                  >
                    Load more profiles
                  </Button>
                ) : (
                  <p className="max-w-sm text-center text-xs leading-relaxed text-ink-faint">
                    You have reached the end of the directory. New work and new portfolios are
                    added as the generation ships.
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
