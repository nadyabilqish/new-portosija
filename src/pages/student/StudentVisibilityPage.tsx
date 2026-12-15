import { useState } from "react";
import {
  ArrowUpRight,
  CircleAlert,
  CircleCheck,
  Copy,
  Eye,
  Globe2,
  Lock,
  Search,
  UserRound,
} from "lucide-react";
import { Link } from "react-router";
import { DashboardHeader, MiniStatus, Panel } from "../../components/dashboard/ui";
import { Button, LinkButton } from "../../components/common/Button";
import { Modal } from "../../components/common/Modal";
import { PageLoader } from "../../components/common/Spinner";
import { useToast } from "../../components/common/Toast";
import { useAuth } from "../../context/AuthContext";
import { useApiData } from "../../hooks/useApiData";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useStudentProfile } from "../../hooks/useStudentProfile";
import { projectsApi, studentsApi } from "../../services/api";

export function StudentVisibilityPage() {
  useDocumentTitle("Visibility");
  const { user } = useAuth();
  const { student, loading, reload } = useStudentProfile(user?.username);
  const { data: projectData } = useApiData(
    () => (student ? projectsApi.listForStudent(student.id) : Promise.resolve([])),
    `visibility-projects-${student?.id ?? "none"}`,
  );
  const { toast } = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const projects = (projectData ?? []).filter((project) => project.status === "published");

  if (loading || !student) return <PageLoader label="Loading visibility settings" />;

  const checks = [
    {
      label: "Profile introduction",
      detail: "Name, tagline, and about text are filled.",
      done: Boolean(student.name && student.tagline && student.bio.length > 60),
      to: "/dashboard/profile",
    },
    {
      label: "A portrait photo",
      detail: "Your directory card looks better with a face.",
      done: Boolean(student.avatar),
      to: "/dashboard/profile",
    },
    {
      label: "Skills listed",
      detail: "At least three skills for directory search.",
      done: student.skills.length >= 3,
      to: "/dashboard/skills",
    },
    {
      label: "At least one project",
      detail: "Published work is the point of the portfolio.",
      done: projects.length > 0,
      to: "/dashboard/projects",
    },
    {
      label: "Contact links",
      detail: "Email is always shown. Social links are optional.",
      done: Boolean(student.email),
      to: "/dashboard/profile",
    },
  ];
  const completed = checks.filter((check) => check.done).length;
  const canPublish = completed === checks.length;
  const publicUrl = `${window.location.origin}/u/${student.username}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      toast({ title: "Link copied", message: publicUrl, tone: "success" });
    } catch {
      toast({
        title: "Could not copy",
        message: "Select the link manually and copy it from the browser.",
        tone: "error",
      });
    }
  };

  const setPublished = async (published: boolean) => {
    setBusy(true);
    try {
      await studentsApi.update(student.username, { published });
      setConfirmOpen(false);
      reload();
      toast({
        title: published ? "Portfolio published" : "Portfolio set to private",
        message: published
          ? "Your profile is now listed in the student directory."
          : "Your portfolio is hidden from visitors. Existing links will show a private notice.",
        tone: "success",
      });
    } catch (error) {
      toast({
        title: "Could not update visibility",
        message: error instanceof Error ? error.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="Portfolio"
        title="Decide who gets to see your work."
        description="Publishing is instant and you can reverse it at any time. There is no approval step."
      />

      <section
        className={
          student.published
            ? "border border-emerald-700/20 bg-emerald-50 p-6 sm:p-7"
            : "border border-amber-600/25 bg-amber-50 p-6 sm:p-7"
        }
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              {student.published ? (
                <Globe2 size={17} className="text-emerald-700" />
              ) : (
                <Lock size={17} className="text-amber-700" />
              )}
              <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-ink-faint">
                Current status
              </p>
            </div>
            <h2 className="mt-3 text-[clamp(1.6rem,3vw,2.4rem)] font-bold leading-none tracking-[-0.04em] text-ink">
              {student.published ? "Live in the directory." : "Private draft."}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
              {student.published
                ? "Visitors can open your portfolio from the student directory and find your published projects. Your contact email is visible to people who want to reach you."
                : "Your portfolio is only visible to you and platform administrators. Projects marked as published will appear once the portfolio itself is public."}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <LinkButton
              to={`/u/${student.username}?preview=1`}
              external
              variant="outline"
              iconRight={<ArrowUpRight size={13} />}
            >
              {student.published ? "View live portfolio" : "Preview draft"}
            </LinkButton>
            {student.published ? (
              <Button
                variant="danger"
                onClick={() => setConfirmOpen(true)}
                iconLeft={<Lock size={13} />}
              >
                Make private
              </Button>
            ) : (
              <Button
                onClick={() => void setPublished(true)}
                loading={busy}
                disabled={!canPublish}
                iconLeft={<Globe2 size={13} />}
              >
                Publish portfolio
              </Button>
            )}
          </div>
        </div>

        {!student.published && !canPublish && (
          <p className="mt-5 flex items-start gap-2 border-t border-amber-700/15 pt-4 text-xs leading-relaxed text-amber-900">
            <CircleAlert size={14} className="mt-0.5 shrink-0" />
            Finish the missing checklist items below before publishing. This keeps the
            directory useful for visitors.
          </p>
        )}
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        <Panel
          className="xl:col-span-7"
          title="Publishing checklist"
          description={`${completed} of ${checks.length} items ready.`}
          action={
            <MiniStatus tone={canPublish ? "green" : "amber"}>
              {canPublish ? "Ready" : "Needs attention"}
            </MiniStatus>
          }
        >
          <ul>
            {checks.map((check) => (
              <li
                key={check.label}
                className="flex items-start gap-3 border-b border-line py-3.5 last:border-b-0"
              >
                {check.done ? (
                  <CircleCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                ) : (
                  <span className="mt-1 size-3.5 shrink-0 rounded-full border border-ink/25" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-ink">{check.label}</p>
                  <p className="mt-0.5 text-[0.6875rem] leading-relaxed text-ink-faint">
                    {check.detail}
                  </p>
                </div>
                {!check.done && (
                  <Link
                    to={check.to}
                    className="shrink-0 text-[0.6875rem] font-semibold text-electric-dark transition hover:text-ink"
                  >
                    Fix →
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-6 xl:col-span-5">
          <Panel title="Public link">
            <p className="text-[0.6875rem] leading-relaxed text-ink-soft">
              Share this address on applications, social profiles, or your CV.
            </p>
            <div className="mt-4 flex items-center gap-2 border border-line bg-canvas px-3 py-2">
              <span className="min-w-0 flex-1 truncate font-mono text-[0.625rem] text-ink-soft">
                /u/{student.username}
              </span>
              <button
                type="button"
                onClick={() => void copy()}
                className="grid size-7 shrink-0 place-items-center text-ink-faint transition hover:text-electric"
                aria-label="Copy public portfolio link"
              >
                <Copy size={14} />
              </button>
            </div>
            <ul className="mt-5 space-y-2.5 text-[0.6875rem] leading-relaxed text-ink-soft">
              <li className="flex items-start gap-2">
                <Search size={13} className="mt-0.5 shrink-0 text-electric" />
                Listed in the searchable student directory.
              </li>
              <li className="flex items-start gap-2">
                <UserRound size={13} className="mt-0.5 shrink-0 text-electric" />
                Shown on project pages where you are credited.
              </li>
              <li className="flex items-start gap-2">
                <Eye size={13} className="mt-0.5 shrink-0 text-electric" />
                Visitors can report content; administrators review reports.
              </li>
            </ul>
          </Panel>

          <Panel title="What stays private">
            <ul className="space-y-3 text-[0.6875rem] leading-relaxed text-ink-soft">
              <li className="flex items-start gap-2">
                <Lock size={13} className="mt-0.5 shrink-0 text-ink-faint" />
                Draft projects never appear on the public portfolio.
              </li>
              <li className="flex items-start gap-2">
                <Lock size={13} className="mt-0.5 shrink-0 text-ink-faint" />
                Section visibility settings in the visual editor only affect your own page.
              </li>
              <li className="flex items-start gap-2">
                <Lock size={13} className="mt-0.5 shrink-0 text-ink-faint" />
                Account email and password are never shown publicly. The contact address is a
                separate public field.
              </li>
            </ul>
            <Link
              to="/dashboard/settings"
              className="mt-5 inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold text-ink transition hover:text-electric"
            >
              Account settings <ArrowUpRight size={12} />
            </Link>
          </Panel>
        </div>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Make your portfolio private?"
        description="Visitors will no longer find you in the directory. Your data and projects are kept exactly as they are."
        size="sm"
      >
        <p className="text-sm leading-relaxed text-ink-soft">
          Anyone with the direct link will see a private notice. You can publish again at any
          time from this page.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
            Keep public
          </Button>
          <Button variant="danger" loading={busy} onClick={() => void setPublished(false)}>
            Make private
          </Button>
        </div>
      </Modal>
    </div>
  );
}
