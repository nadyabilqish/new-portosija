import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  Search,
  ShieldAlert,
  Star,
  Users,
} from "lucide-react";
import { Link } from "react-router";
import { DashboardHeader, MiniStatus, Panel, StatCard } from "../../components/dashboard/ui";
import { Avatar } from "../../components/common/Avatar";
import { Button } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import { Modal } from "../../components/common/Modal";
import { PageLoader } from "../../components/common/Spinner";
import { useToast } from "../../components/common/Toast";
import { useApiData } from "../../hooks/useApiData";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { studentsApi } from "../../services/api";
import type { Student } from "../../types";
import { cn } from "../../utils/format";

type Filter = "all" | "published" | "private" | "featured" | "suspended";

export function AdminStudentsPage() {
  useDocumentTitle("Students");
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [suspendTarget, setSuspendTarget] = useState<Student | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [suspending, setSuspending] = useState(false);

  const {
    data: students,
    loading,
    error,
    reload,
  } = useApiData(() => studentsApi.listAll(), "admin-students");
  const { data: featured, reload: reloadFeatured } = useApiData(
    () => studentsApi.listFeatured(),
    "admin-featured-students",
  );

  const featuredIds = useMemo(
    () => new Set((featured ?? []).map((student) => student.id)),
    [featured],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (students ?? []).filter((student) => {
      const matchesQuery =
        !term ||
        [student.name, student.username, student.email, student.areasOfInterest.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(term);
      const matchesFilter =
        filter === "all"
          ? true
          : filter === "published"
            ? student.published
            : filter === "private"
              ? !student.published
              : filter === "featured"
                ? featuredIds.has(student.id)
                : !student.verified;
      return matchesQuery && matchesFilter;
    });
  }, [students, query, filter, featuredIds]);

  if (loading) return <PageLoader label="Loading students" />;
  if (error) {
    return (
      <EmptyState
        title="Students could not be loaded"
        description={error}
        action={
          <Button variant="outline" onClick={reload}>
            Try again
          </Button>
        }
      />
    );
  }

  const list = students ?? [];
  const publishedCount = list.filter((student) => student.published).length;

  const toggleFeatured = async (student: Student) => {
    setBusyId(student.id);
    const next = !featuredIds.has(student.id);
    try {
      await studentsApi.setFeatured(student.id, next);
      reloadFeatured();
      toast({
        title: next ? "Student featured" : "Student removed from featured",
        message: student.name,
        tone: "success",
      });
    } catch (toggleError) {
      toast({
        title: "Could not update featured status",
        message: toggleError instanceof Error ? toggleError.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  const suspend = async () => {
    if (!suspendTarget) return;
    setSuspending(true);
    try {
      await studentsApi.setSuspended(suspendTarget.id);
      toast({
        title: "Student suspended",
        message: `${suspendTarget.name}'s portfolio is now private.`,
        tone: "success",
      });
      setSuspendTarget(null);
      reload();
      reloadFeatured();
    } catch (suspendError) {
      toast({
        title: "Could not suspend student",
        message: suspendError instanceof Error ? suspendError.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setSuspending(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="Management"
        title="Every student in the generation."
        description="Review portfolios, curate the featured selection, and take action when a profile breaches platform guidelines."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total records" value={list.length} meta="All student accounts" icon={<Users size={14} />} />
        <StatCard
          label="Published"
          value={publishedCount}
          meta={`${list.length - publishedCount} private draft${list.length - publishedCount === 1 ? "" : "s"}`}
          icon={<Eye size={14} />}
        />
        <StatCard
          label="Featured"
          value={featuredIds.size}
          meta="Shown on the homepage"
          icon={<Star size={14} />}
          accent
        />
      </div>

      <Panel padded={false}>
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-2 border border-line bg-canvas px-3">
            <Search size={15} className="text-ink-faint" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, username, email, specialisation…"
              className="h-9 w-full bg-transparent text-xs text-ink outline-none placeholder:text-ink-faint"
              aria-label="Search students"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {(
              [
                ["all", "All"],
                ["published", "Published"],
                ["private", "Private"],
                ["featured", "Featured"],
                ["suspended", "Suspended"],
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
              icon={<Users size={20} />}
              title="No students in this view"
              description="Try a different search term or filter. New students appear here after redeeming an invitation."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                  }}
                >
                  Reset filters
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden grid-cols-[minmax(0,2.2fr)_1fr_7rem_7rem_9rem] gap-4 border-b border-line bg-canvas/60 px-5 py-2.5 lg:grid">
              {["Student", "Specialisation", "Portfolio", "Status", "Actions"].map((heading) => (
                <span
                  key={heading}
                  className="font-mono text-[0.5rem] uppercase tracking-[0.14em] text-ink-faint"
                >
                  {heading}
                </span>
              ))}
            </div>
            <ul className="divide-y divide-line">
              {filtered.map((student) => {
                const isFeatured = featuredIds.has(student.id);
                return (
                  <li
                    key={student.id}
                    className="grid gap-3 px-4 py-4 sm:px-5 lg:grid-cols-[minmax(0,2.2fr)_1fr_7rem_7rem_9rem] lg:items-center lg:gap-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar
                        src={student.avatar}
                        name={student.name}
                        rounded
                        className="size-10 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="truncate text-sm font-bold text-ink">{student.name}</p>
                          {isFeatured && <Star size={12} className="shrink-0 text-electric" />}
                          {!student.verified && (
                            <ShieldAlert size={12} className="shrink-0 text-signal" />
                          )}
                        </div>
                        <p className="truncate font-mono text-[0.5625rem] uppercase tracking-[0.08em] text-ink-faint">
                          @{student.username} · {student.email}
                        </p>
                      </div>
                    </div>

                    <div className="hidden lg:block">
                      <p className="text-xs text-ink-soft">{student.areasOfInterest.join(" · ")}</p>
                      <p className="mt-0.5 font-mono text-[0.5rem] uppercase tracking-[0.1em] text-ink-faint">
                        {student.className}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:block">
                      <MiniStatus tone={student.published ? "green" : "amber"}>
                        {student.published ? "Public" : "Private"}
                      </MiniStatus>
                      <p className="text-[0.5625rem] text-ink-faint lg:hidden">
                        {student.areasOfInterest.join(" · ")}
                      </p>
                    </div>

                    <div className="hidden lg:block">
                      <MiniStatus tone={student.verified ? "blue" : "red"}>
                        {student.verified ? "Verified" : "Unverified"}
                      </MiniStatus>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void toggleFeatured(student)}
                        disabled={busyId === student.id}
                        className={cn(
                          "grid size-8 place-items-center border transition disabled:opacity-50",
                          isFeatured
                            ? "border-electric bg-electric text-white"
                            : "border-line bg-paper text-ink-soft hover:border-electric hover:text-electric",
                        )}
                        aria-label={isFeatured ? `Remove ${student.name} from featured` : `Feature ${student.name}`}
                        title={isFeatured ? "Remove from featured" : "Feature student"}
                      >
                        <Star size={14} fill={isFeatured ? "currentColor" : "none"} />
                      </button>
                      <Link
                        to={`/u/${student.username}${student.published ? "" : "?preview=1"}`}
                        target="_blank"
                        rel="noreferrer"
                        className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-ink hover:text-ink"
                        aria-label={`Open ${student.name}'s portfolio`}
                        title="Open portfolio"
                      >
                        <ArrowUpRight size={14} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setSuspendTarget(student)}
                        disabled={!student.published}
                        className="grid size-8 place-items-center border border-line bg-paper text-ink-soft transition hover:border-signal hover:text-signal disabled:opacity-30"
                        aria-label={`Suspend ${student.name}`}
                        title="Suspend portfolio"
                      >
                        <EyeOff size={14} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center justify-between border-t border-line px-5 py-3 text-[0.625rem] text-ink-faint">
              <span>
                Showing {filtered.length} of {list.length} student records
              </span>
              <span className="font-mono uppercase tracking-[0.1em]">Mock API</span>
            </div>
          </>
        )}
      </Panel>

      <p className="text-[0.6875rem] leading-relaxed text-ink-faint">
        Suspending a portfolio hides it and removes its verified badge. It does not delete the
        account. In production this action should be logged and reversible by an administrator.
      </p>

      <Modal
        open={Boolean(suspendTarget)}
        onClose={() => setSuspendTarget(null)}
        title="Suspend this portfolio?"
        description="The portfolio will be made private and its verified badge removed."
        size="sm"
      >
        <div className="flex items-start gap-3 border border-signal/20 bg-signal/5 p-4">
          <ShieldAlert size={18} className="mt-0.5 shrink-0 text-signal" />
          <p className="text-xs leading-relaxed text-ink-soft">
            <strong className="font-semibold text-ink">{suspendTarget?.name}</strong> will no longer
            appear in the student directory. Keep a written record of the reason for this action.
          </p>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setSuspendTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" loading={suspending} onClick={() => void suspend()}>
            Suspend portfolio
          </Button>
        </div>
      </Modal>
    </div>
  );
}
