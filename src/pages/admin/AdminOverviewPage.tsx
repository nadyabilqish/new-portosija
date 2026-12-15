import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CircleAlert,
  Copy,
  Flag,
  FolderKanban,
  Mail,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { Link } from "react-router";
import { StatCard, DashboardHeader, MiniStatus, Panel } from "../../components/dashboard/ui";
import { Button, LinkButton } from "../../components/common/Button";
import { PageLoader } from "../../components/common/Spinner";
import { useToast } from "../../components/common/Toast";
import { useApiData } from "../../hooks/useApiData";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import {
  adminApi,
  invitationsApi,
  reportsApi,
  studentsApi,
} from "../../services/api";
import { cn, formatDate } from "../../utils/format";

export function AdminOverviewPage() {
  useDocumentTitle("Admin overview");
  const { toast } = useToast();
  const { data: stats, loading } = useApiData(() => adminApi.stats(), "admin-stats");
  const { data: reports } = useApiData(() => reportsApi.list(), "admin-overview-reports");
  const { data: invitations } = useApiData(
    () => invitationsApi.list(),
    "admin-overview-invitations",
  );
  const { data: students } = useApiData(() => studentsApi.listAll(), "admin-overview-students");

  if (loading || !stats) return <PageLoader label="Loading platform overview" />;

  const openReports = (reports ?? []).filter((report) => report.status === "open");
  const activeInvites = (invitations ?? []).filter((invitation) => invitation.status === "active");
  const areaCounts = new Map<string, number>();
  (students ?? []).forEach((student) => {
    student.areasOfInterest.forEach((area) => {
      areaCounts.set(area, (areaCounts.get(area) ?? 0) + 1);
    });
  });
  const distribution = [...areaCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7)
    .map(([name, count]) => ({ name, count }));
  const maxCount = Math.max(1, ...distribution.map((item) => item.count));
  const published = (students ?? []).filter((student) => student.published).length;

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast({ title: "Invitation copied", message: code, tone: "success" });
    } catch {
      toast({ title: "Could not copy", message: code, tone: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="Platform overview"
        title="The generation, at a glance."
        description="A read on what is published, what needs attention, and who is waiting for an invitation."
        actions={
          <>
            <LinkButton
              to="/admin/invitations"
              variant="outline"
              size="sm"
              iconLeft={<Mail size={13} />}
            >
              Invite a student
            </LinkButton>
            <LinkButton to="/" size="sm" iconRight={<ArrowUpRight size={13} />}>
              Public site
            </LinkButton>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Students"
          value={stats.totalStudents}
          meta={`${published} public portfolios`}
          icon={<Users size={15} />}
        />
        <StatCard
          label="Projects"
          value={stats.totalProjects}
          meta={`${stats.featuredProjects} featured`}
          icon={<FolderKanban size={15} />}
        />
        <StatCard
          label="Open reports"
          value={stats.openReports}
          meta="Needs a decision"
          icon={<Flag size={15} />}
          accent={stats.openReports > 0}
        />
        <StatCard
          label="Active invitations"
          value={stats.activeInvitations}
          meta={`${(invitations ?? []).filter((item) => item.status === "used").length} redeemed`}
          icon={<Mail size={15} />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <Panel
          className="xl:col-span-7"
          title="Reports needing attention"
          description="Reported portfolios and projects are reviewed by administrators."
          action={
            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-1 text-xs font-semibold text-electric-dark transition hover:text-ink"
            >
              All reports <ArrowRight size={12} />
            </Link>
          }
          padded={false}
        >
          {openReports.length === 0 ? (
            <div className="flex items-center gap-3 p-6 text-sm text-ink-soft">
              <ShieldCheck size={18} className="text-emerald-600" />
              No open reports. The platform is clear.
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {openReports.slice(0, 4).map((report) => (
                <li key={report.id} className="flex items-start gap-3 p-5">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center border border-signal/20 bg-signal/5 text-signal">
                    <CircleAlert size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-bold text-ink">{report.targetName}</p>
                      <MiniStatus tone="red">{report.reason}</MiniStatus>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[0.6875rem] leading-relaxed text-ink-soft">
                      {report.details}
                    </p>
                    <p className="mt-1 font-mono text-[0.5rem] uppercase tracking-[0.1em] text-ink-faint">
                      {report.targetType} · {formatDate(report.createdAt)}
                    </p>
                  </div>
                  <Link
                    to="/admin/reports"
                    className="shrink-0 text-[0.625rem] font-semibold text-electric-dark"
                  >
                    Review
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          className="xl:col-span-5"
          title="Active invitations"
          description="Codes waiting to be redeemed by students."
          action={
            <Link
              to="/admin/invitations"
              className="inline-flex items-center gap-1 text-xs font-semibold text-electric-dark transition hover:text-ink"
            >
              Manage <ArrowRight size={12} />
            </Link>
          }
          padded={false}
        >
          {activeInvites.length === 0 ? (
            <div className="p-6">
              <p className="text-sm text-ink-soft">No active invitation codes.</p>
              <LinkButton to="/admin/invitations" size="sm" className="mt-4">
                Create one
              </LinkButton>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {activeInvites.slice(0, 4).map((invitation) => (
                <li
                  key={invitation.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[0.6875rem] font-medium tracking-wide text-ink">
                      {invitation.code}
                    </p>
                    <p className="truncate text-[0.625rem] text-ink-faint">{invitation.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyCode(invitation.code)}
                    className="grid size-7 shrink-0 place-items-center border border-line bg-paper text-ink-faint transition hover:border-electric hover:text-electric"
                    aria-label={`Copy invitation ${invitation.code}`}
                  >
                    <Copy size={12} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-line px-5 py-3">
            <p className="text-[0.625rem] text-ink-faint">
              {stats.monthlyViews.toLocaleString("en-GB")} portfolio views this month (mock
              analytics).
            </p>
          </div>
        </Panel>

        <Panel
          className="xl:col-span-7"
          title="Areas of interest distribution"
          description="Across every student record, published or private."
        >
          <ul className="space-y-3">
            {distribution.map((item) => (
              <li key={item.name} className="grid grid-cols-[1fr_2.5rem] items-center gap-3">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-ink">{item.name}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full bg-mist">
                    <div
                      className={cn(
                        "h-full transition-[width] duration-700",
                        item.count > 0 ? "bg-electric" : "bg-transparent",
                      )}
                      style={{ width: `${(item.count / maxCount) * 100}%` }}
                    />
                  </div>
                </div>
                <span className="text-right font-mono text-[0.625rem] text-ink-faint">
                  {String(item.count).padStart(2, "0")}
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          className="xl:col-span-5"
          title="Quick actions"
          description="Common administrative tasks."
        >
          <ul>
            {[
              {
                icon: Mail,
                label: "Create an invitation",
                meta: "Add a student to the platform",
                to: "/admin/invitations",
              },
              {
                icon: Flag,
                label: "Review reports",
                meta: `${stats.openReports} open`,
                to: "/admin/reports",
              },
              {
                icon: Star,
                label: "Curate featured work",
                meta: `${stats.featuredProjects} featured projects`,
                to: "/admin/featured",
              },
              {
                icon: Users,
                label: "Manage students",
                meta: `${stats.totalStudents} records`,
                to: "/admin/students",
              },
              {
                icon: BarChart3,
                label: "Project monitor",
                meta: "Visibility and feature status",
                to: "/admin/projects",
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
                    <ArrowUpRight
                      size={13}
                      className="text-ink-faint transition group-hover:text-electric"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>

      <div className="flex flex-col gap-3 border border-dashed border-line bg-paper px-5 py-4 text-[0.6875rem] leading-relaxed text-ink-faint sm:flex-row sm:items-center sm:justify-between">
        <p>
          Prototype environment. Administration actions persist in browser storage through the
          mock API and map to the documented endpoints in <code>docs/API.md</code>.
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => window.location.reload()}
          iconLeft={<ShieldCheck size={13} />}
        >
          Refresh data
        </Button>
      </div>
    </div>
  );
}
