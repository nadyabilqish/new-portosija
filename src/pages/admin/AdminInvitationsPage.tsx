import { useMemo, useState, type FormEvent } from "react";
import {
  Check,
  Copy,
  Mail,
  MailPlus,
  Search,
  ShieldCheck,
  TicketCheck,
  UserRound,
  X,
} from "lucide-react";
import { DashboardHeader, MiniStatus, Panel, StatCard } from "../../components/dashboard/ui";
import { Button } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import { Field, Input } from "../../components/common/Field";
import { Modal } from "../../components/common/Modal";
import { PageLoader } from "../../components/common/Spinner";
import { useToast } from "../../components/common/Toast";
import { useApiData } from "../../hooks/useApiData";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { invitationsApi } from "../../services/api";
import type { Invitation } from "../../types";
import { cn, formatDate } from "../../utils/format";

type Filter = "all" | Invitation["status"];

export function AdminInvitationsPage() {
  useDocumentTitle("Invitations");
  const { toast } = useToast();
  const { data, loading, error, reload } = useApiData(
    () => invitationsApi.list(),
    "admin-invitations",
  );
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [formError, setFormError] = useState("");
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState<Invitation | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<Invitation | null>(null);
  const [revoking, setRevoking] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const invitations = data ?? [];
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return invitations.filter((invitation) => {
      const matchesFilter = filter === "all" || invitation.status === filter;
      const matchesQuery =
        !term ||
        [invitation.code, invitation.email, invitation.usedBy ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(term);
      return matchesFilter && matchesQuery;
    });
  }, [invitations, filter, query]);

  if (loading) return <PageLoader label="Loading invitations" />;
  if (error) {
    return (
      <EmptyState
        title="Invitations could not be loaded"
        description={error}
        action={
          <Button variant="outline" onClick={reload}>
            Try again
          </Button>
        }
      />
    );
  }

  const active = invitations.filter((invitation) => invitation.status === "active").length;
  const used = invitations.filter((invitation) => invitation.status === "used").length;

  const copy = async (invitation: Invitation) => {
    try {
      await navigator.clipboard.writeText(invitation.code);
      setCopiedId(invitation.id);
      window.setTimeout(() => setCopiedId(null), 1600);
      toast({ title: "Code copied", message: invitation.code, tone: "success" });
    } catch {
      toast({
        title: "Could not copy",
        message: "Select the code manually and copy it.",
        tone: "error",
      });
    }
  };

  const openCreate = () => {
    setEmail("");
    setFormError("");
    setCreated(null);
    setCreateOpen(true);
  };

  const create = async (event: FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Enter a valid school email address.");
      return;
    }
    if (invitations.some((invitation) => invitation.email.toLowerCase() === email.toLowerCase() && invitation.status === "active")) {
      setFormError("There is already an active invitation for this email.");
      return;
    }
    setCreating(true);
    try {
      const invitation = await invitationsApi.create(email.trim());
      setCreated(invitation);
      setEmail("");
      reload();
      toast({
        title: "Invitation created",
        message: invitation.code,
        tone: "success",
      });
    } catch (createError) {
      setFormError(createError instanceof Error ? createError.message : "Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const revoke = async () => {
    if (!revokeTarget) return;
    setRevoking(true);
    try {
      await invitationsApi.revoke(revokeTarget.id);
      toast({
        title: "Invitation revoked",
        message: `${revokeTarget.code} can no longer be used.`,
        tone: "success",
      });
      setRevokeTarget(null);
      reload();
    } catch (revokeError) {
      toast({
        title: "Could not revoke invitation",
        message: revokeError instanceof Error ? revokeError.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setRevoking(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="Management"
        title="Invitations, not open sign-ups."
        description="Accounts are created only through a single-use code issued here. Registration stays closed to the public."
        actions={
          <Button size="sm" onClick={openCreate} iconLeft={<MailPlus size={14} />}>
            New invitation
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Active codes" value={active} meta="Ready to redeem" icon={<TicketCheck size={14} />} accent />
        <StatCard label="Redeemed" value={used} meta="Accounts created" icon={<Check size={14} />} />
        <StatCard label="Total issued" value={invitations.length} meta="All time" icon={<Mail size={14} />} />
      </div>

      <Panel padded={false}>
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-2 border border-line bg-canvas px-3">
            <Search size={15} className="text-ink-faint" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search code, email, or redeemed by…"
              className="h-9 w-full bg-transparent text-xs text-ink outline-none placeholder:text-ink-faint"
              aria-label="Search invitations"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {(
              [
                ["all", "All"],
                ["active", "Active"],
                ["used", "Used"],
                ["revoked", "Revoked"],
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
              icon={<Mail size={20} />}
              title="No invitations in this view"
              description="Create an invitation for a student who needs access, or clear the filters to see the full list."
              action={
                <Button onClick={openCreate} iconLeft={<MailPlus size={14} />}>
                  Create invitation
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[42rem] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-canvas/60">
                  {["Code", "Email", "Status", "Created", "Redeemed by", "Actions"].map(
                    (heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="px-4 py-2.5 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-ink-faint"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((invitation) => (
                  <tr key={invitation.id} className="transition hover:bg-canvas/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <code className="font-mono text-[0.6875rem] font-medium tracking-wide text-ink">
                          {invitation.code}
                        </code>
                        <button
                          type="button"
                          onClick={() => void copy(invitation)}
                          className="grid size-6 place-items-center text-ink-faint transition hover:text-electric"
                          aria-label={`Copy ${invitation.code}`}
                        >
                          {copiedId === invitation.id ? (
                            <Check size={12} className="text-emerald-600" />
                          ) : (
                            <Copy size={12} />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="max-w-[14rem] truncate px-4 py-3 text-xs text-ink-soft">
                      {invitation.email}
                    </td>
                    <td className="px-4 py-3">
                      <MiniStatus
                        tone={
                          invitation.status === "active"
                            ? "green"
                            : invitation.status === "used"
                              ? "blue"
                              : "red"
                        }
                      >
                        {invitation.status}
                      </MiniStatus>
                    </td>
                    <td className="px-4 py-3 text-[0.6875rem] text-ink-faint">
                      {formatDate(invitation.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      {invitation.usedBy ? (
                        <span className="inline-flex items-center gap-1.5 text-[0.6875rem] text-ink-soft">
                          <UserRound size={11} /> {invitation.usedBy}
                        </span>
                      ) : (
                        <span className="text-[0.6875rem] text-ink-faint">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {invitation.status === "active" ? (
                        <button
                          type="button"
                          onClick={() => setRevokeTarget(invitation)}
                          className="inline-flex items-center gap-1 text-[0.625rem] font-semibold text-signal transition hover:opacity-70"
                        >
                          <X size={11} /> Revoke
                        </button>
                      ) : (
                        <span className="text-[0.625rem] text-ink-faint">No action</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-line px-4 py-3 text-[0.625rem] text-ink-faint">
          <span>
            Showing {filtered.length} of {invitations.length} invitations
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={11} className="text-emerald-700" /> Codes are single-use
          </span>
        </div>
      </Panel>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create an invitation"
        description="The student uses this code once during registration. Share it privately."
        size="md"
      >
        {created ? (
          <div className="border border-emerald-700/20 bg-emerald-50 p-5">
            <p className="text-sm font-semibold text-emerald-950">Invitation ready</p>
            <p className="mt-1 text-xs text-emerald-900/80">
              Send this code to {created.email}. It is shown only in this prototype.
            </p>
            <div className="mt-4 flex items-center gap-2 border border-emerald-900/15 bg-white/70 px-3 py-2.5">
              <code className="flex-1 font-mono text-sm tracking-wide text-emerald-950">
                {created.code}
              </code>
              <button
                type="button"
                onClick={() => void copy(created)}
                className="grid size-7 place-items-center text-emerald-800 transition hover:text-emerald-950"
                aria-label="Copy new invitation code"
              >
                {copiedId === created.id ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" onClick={openCreate}>
                Create another
              </Button>
              <Button onClick={() => setCreateOpen(false)}>Done</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={create} className="space-y-4">
            <Field
              label="Student email"
              htmlFor="invitation-email"
              required
              hint="Use the school address"
            >
              <Input
                id="invitation-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@student.smkn9bekasi.sch.id"
                autoComplete="off"
              />
            </Field>
            {formError && (
              <p className="text-xs font-medium text-signal" role="alert">
                {formError}
              </p>
            )}
            <div className="flex items-start gap-2.5 border border-line bg-canvas px-3.5 py-3 text-[0.6875rem] leading-relaxed text-ink-soft">
              <TicketCheck size={14} className="mt-0.5 shrink-0 text-electric" />
              The code is generated by the API. In production it would be emailed to the student
              and expire after a set period.
            </div>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={creating} iconLeft={<MailPlus size={14} />}>
                Generate code
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        title="Revoke this invitation?"
        description="The code will stop working immediately. A used code cannot be un-used."
        size="sm"
      >
        <p className="text-sm leading-relaxed text-ink-soft">
          Revoke <code className="font-mono text-ink">{revokeTarget?.code}</code> for{" "}
          {revokeTarget?.email}?
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setRevokeTarget(null)}>
            Keep active
          </Button>
          <Button variant="danger" loading={revoking} onClick={() => void revoke()}>
            Revoke code
          </Button>
        </div>
      </Modal>
    </div>
  );
}
