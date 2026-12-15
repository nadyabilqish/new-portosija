import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  CircleAlert,
  Clock,
  Flag,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { Link } from "react-router";
import { DashboardHeader, MiniStatus, Panel, StatCard } from "../../components/dashboard/ui";
import { Button } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import { PageLoader } from "../../components/common/Spinner";
import { useToast } from "../../components/common/Toast";
import { useApiData } from "../../hooks/useApiData";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { reportsApi } from "../../services/api";
import type { Report } from "../../types";
import { cn, formatDate } from "../../utils/format";

type Filter = "all" | Report["status"];

const statusStyles: Record<Report["status"], string> = {
  open: "border-signal/25 bg-signal/[0.03]",
  resolved: "border-emerald-700/20 bg-emerald-50/50",
  dismissed: "border-line bg-paper",
};

export function AdminReportsPage() {
  useDocumentTitle("Reports");
  const { toast } = useToast();
  const { data, loading, error, reload } = useApiData(() => reportsApi.list(), "admin-reports");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const reports = data ?? [];
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return reports
      .filter((report) => {
        const matchesFilter = filter === "all" || report.status === filter;
        const matchesQuery =
          !term ||
          [report.targetName, report.reason, report.details, report.reporter, report.targetUrl]
            .join(" ")
            .toLowerCase()
            .includes(term);
        return matchesFilter && matchesQuery;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [reports, filter, query]);

  if (loading) return <PageLoader label="Loading reports" />;
  if (error) {
    return (
      <EmptyState
        title="Reports could not be loaded"
        description={error}
        action={
          <Button variant="outline" onClick={reload}>
            Try again
          </Button>
        }
      />
    );
  }

  const open = reports.filter((report) => report.status === "open").length;
  const resolved = reports.filter((report) => report.status === "resolved").length;
  const dismissed = reports.filter((report) => report.status === "dismissed").length;

  const setStatus = async (report: Report, status: Report["status"]) => {
    setBusyId(report.id);
    try {
      await reportsApi.setStatus(report.id, status);
      reload();
      toast({
        title:
          status === "resolved"
            ? "Report resolved"
            : status === "dismissed"
              ? "Report dismissed"
              : "Report reopened",
        message: report.targetName,
        tone: "success",
      });
    } catch (statusError) {
      toast({
        title: "Could not update report",
        message: statusError instanceof Error ? statusError.message : "Please try again.",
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
        title="Reports and moderation."
        description="Every report is a request to look closely. Resolve it with a written decision, or dismiss it with a reason."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Open"
          value={open}
          meta="Awaiting review"
          icon={<Flag size={14} />}
          accent={open > 0}
        />
        <StatCard label="Resolved" value={resolved} meta="Action taken" icon={<Check size={14} />} />
        <StatCard label="Dismissed" value={dismissed} meta="No action needed" icon={<X size={14} />} />
      </div>

      <Panel padded={false}>
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-2 border border-line bg-canvas px-3">
            <Search size={15} className="text-ink-faint" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search target, reason, details…"
              className="h-9 w-full bg-transparent text-xs text-ink outline-none placeholder:text-ink-faint"
              aria-label="Search reports"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {(
              [
                ["all", "All"],
                ["open", "Open"],
                ["resolved", "Resolved"],
                ["dismissed", "Dismissed"],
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
              icon={<ShieldCheck size={20} />}
              title={filter === "open" ? "No open reports" : "No reports in this view"}
              description="When a visitor reports a portfolio or project, it appears here for review."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                  }}
                >
                  Show all reports
                </Button>
              }
            />
          </div>
        ) : (
          <div>
            <h2 className="sr-only">Report queue</h2>
            <ul className="divide-y divide-line">
              {filtered.map((report) => (
              <li key={report.id} className="p-5 sm:px-6">
                <article className={cn("border p-4 sm:p-5", statusStyles[report.status])}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span
                        className={cn(
                          "mt-0.5 grid size-9 shrink-0 place-items-center border",
                          report.status === "open"
                            ? "border-signal/25 bg-paper text-signal"
                            : "border-line bg-paper text-ink-soft",
                        )}
                      >
                        {report.status === "open" ? (
                          <CircleAlert size={16} />
                        ) : report.status === "resolved" ? (
                          <Check size={16} />
                        ) : (
                          <X size={16} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <MiniStatus
                            tone={
                              report.status === "open"
                                ? "red"
                                : report.status === "resolved"
                                  ? "green"
                                  : "blue"
                            }
                          >
                            {report.status}
                          </MiniStatus>
                          <span className="font-mono text-[0.5rem] uppercase tracking-[0.12em] text-ink-faint">
                            {report.targetType} · {formatDate(report.createdAt)}
                          </span>
                        </div>
                        <h3 className="mt-2 text-sm font-bold text-ink">{report.targetName}</h3>
                        <p className="mt-0.5 text-[0.6875rem] font-medium text-electric-dark">
                          {report.reason}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={report.targetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 border border-line bg-paper px-2.5 py-1.5 text-[0.625rem] font-semibold text-ink-soft transition hover:border-ink hover:text-ink"
                    >
                      Open target <ArrowUpRight size={11} />
                    </Link>
                  </div>

                  <p className="mt-4 max-w-3xl text-xs leading-relaxed text-ink-soft">
                    {report.details}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[0.5rem] uppercase tracking-[0.1em] text-ink-faint">
                      <Clock size={11} /> Reported by {report.reporter}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {report.status === "open" ? (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            loading={busyId === report.id}
                            onClick={() => void setStatus(report, "dismissed")}
                          >
                            Dismiss
                          </Button>
                          <Button
                            size="sm"
                            loading={busyId === report.id}
                            onClick={() => void setStatus(report, "resolved")}
                            iconLeft={<Check size={13} />}
                          >
                            Mark resolved
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          loading={busyId === report.id}
                          onClick={() => void setStatus(report, "open")}
                        >
                          Reopen report
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
          </div>
        )}
      </Panel>

      <p className="text-[0.6875rem] leading-relaxed text-ink-faint">
        Moderation note: in production, status changes should record the administrator, a
        timestamp, and an optional internal decision note. The current frontend calls{" "}
        <code>PATCH /reports/:id</code> through the service layer.
      </p>
    </div>
  );
}
