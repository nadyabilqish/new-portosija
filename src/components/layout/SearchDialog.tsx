import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import {
  ArrowUpRight,
  FolderKanban,
  Loader2,
  Search,
  Users,
  X,
} from "lucide-react";
import { useNavigate } from "react-router";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";
import { projectsApi, studentsApi } from "../../services/api";
import { navItems } from "../../config/nav";
import { cn } from "../../utils/format";

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

type ResultGroup = "Students" | "Projects" | "Pages";

interface SearchResult {
  id: string;
  label: string;
  meta: string;
  to: string;
  group: ResultGroup;
}

const pageResults: SearchResult[] = navItems.map((item) => ({
  id: `page-${item.to}`,
  label: item.label,
  meta: item.to,
  to: item.to,
  group: "Pages",
}));

function groupIcon(group: ResultGroup) {
  if (group === "Students") return Users;
  if (group === "Projects") return FolderKanban;
  return ArrowUpRight;
}

export function SearchDialog({ open, onClose, returnFocusRef }: SearchDialogProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>(pageResults);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const term = query.trim().toLowerCase();
    let active = true;

    const timer = window.setTimeout(() => {
      if (!term) {
        setResults(pageResults);
        setLoading(false);
        setActiveIndex(0);
        return;
      }

      setLoading(true);
      Promise.all([
        studentsApi.list({ query: term }),
        projectsApi.list({ query: term }),
      ])
        .then(([students, projects]) => {
          if (!active) return;
          const studentResults: SearchResult[] = students.slice(0, 5).map((student) => ({
            id: `student-${student.id}`,
            label: student.name,
            meta: student.areasOfInterest.join(" · "),
            to: `/u/${student.username}`,
            group: "Students",
          }));
          const projectResults: SearchResult[] = projects.slice(0, 5).map((project) => ({
            id: `project-${project.id}`,
            label: project.title,
            meta: `${project.category} · ${project.year}`,
            to: `/projects/${project.slug}`,
            group: "Projects",
          }));
          const matches: SearchResult[] = pageResults.filter((page) =>
            `${page.label} ${page.meta}`.toLowerCase().includes(term),
          );
          setResults([...studentResults, ...projectResults, ...matches]);
          setActiveIndex(0);
          setLoading(false);
        })
        .catch(() => {
          if (!active) return;
          setResults([]);
          setLoading(false);
        });
    }, term ? 180 : 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
      );
      if (!nodes || nodes.length === 0) return;
      const focusable = Array.from(nodes).filter((node) => node.offsetParent !== null);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      const target = returnFocusRef?.current;
      if (target?.isConnected) {
        target.focus();
        if (returnFocusRef) returnFocusRef.current = null;
      } else if (previous?.isConnected && previous !== document.body) {
        previous.focus();
      }
    };
  }, [open, onClose, returnFocusRef]);

  useEffect(() => {
    if (!open) return;
    const option = document.getElementById(`search-option-${activeIndex}`);
    option?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  if (!open) return null;

  const choose = (result: SearchResult | undefined) => {
    if (!result) return;
    navigate(result.to);
    onClose();
  };

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => Math.min(current + 1, Math.max(results.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(results[activeIndex]);
    }
  };

  return (
    <div className="fixed inset-0 z-[90]">
      <button
        type="button"
        className="absolute inset-0 cursor-default bg-navy/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="Close search"
        tabIndex={-1}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="site-search-title"
        className="absolute left-1/2 top-[4.75rem] flex max-h-[min(72dvh,36rem)] w-[min(42rem,calc(100vw-2rem))] -translate-x-1/2 flex-col overflow-hidden rounded-xl border border-line bg-paper shadow-[0_24px_70px_rgba(11,16,38,0.22)] max-lg:inset-0 max-lg:top-0 max-lg:h-[100dvh] max-lg:max-h-none max-lg:w-full max-lg:translate-x-0 max-lg:rounded-none max-lg:border-0"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search size={18} className="shrink-0 text-ink-faint" />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-autocomplete="list"
            aria-activedescendant={
              results.length > 0 ? `search-option-${activeIndex}` : undefined
            }
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Search students, projects…"
            aria-label="Search students and projects"
            className="h-10 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-faint"
          />
          {loading && <Loader2 size={16} className="shrink-0 animate-spin text-ink-faint" />}
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-ink-faint transition hover:bg-canvas hover:text-ink"
            aria-label="Close search"
          >
            <X size={17} />
          </button>
        </div>

        <h2 id="site-search-title" className="sr-only">
          Search students, projects, and pages
        </h2>
        <p className="sr-only" role="status">
          {loading
            ? "Searching"
            : results.length === 0
              ? "No results"
              : `${results.length} results`}
        </p>

        <div
          id="search-results"
          role="listbox"
          aria-label="Search results"
          className="min-h-0 flex-1 overflow-y-auto px-2 py-2"
        >
          {loading && results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-ink-faint">Searching…</p>
          ) : results.length === 0 ? (
            <p className="px-3 py-10 text-center text-sm text-ink-faint">
              No matches. Try another name.
            </p>
          ) : (
            results.map((result, index) => {
              const previous = results[index - 1];
              const showGroup = !previous || previous.group !== result.group;
              const Icon = groupIcon(result.group);
              return (
                <Fragment key={result.id}>
                  {showGroup && (
                    <p
                      role="presentation"
                      className={cn(
                        "px-3 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint",
                        index === 0 ? "pb-1.5 pt-2" : "pb-1.5 pt-5",
                      )}
                    >
                      {result.group}
                    </p>
                  )}
                  <button
                    type="button"
                    id={`search-option-${index}`}
                    role="option"
                    aria-selected={index === activeIndex}
                    onClick={() => choose(result)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition",
                      index === activeIndex ? "bg-canvas" : "hover:bg-canvas/70",
                    )}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-paper text-ink-soft">
                      <Icon size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {result.label}
                      </span>
                      <span className="block truncate text-[0.6875rem] text-ink-faint">
                        {result.meta}
                      </span>
                    </span>
                    <ArrowUpRight size={14} className="shrink-0 text-ink-faint" />
                  </button>
                </Fragment>
              );
            })
          )}
        </div>

        <div className="hidden items-center justify-between border-t border-line px-4 py-2.5 text-[0.625rem] text-ink-faint sm:flex">
          <span>↑↓ to move · Enter to open · Esc to close</span>
          <span>Students · Projects · Pages</span>
        </div>
      </div>
    </div>
  );
}
