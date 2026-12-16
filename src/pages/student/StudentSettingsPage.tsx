import { useEffect, useState, type FormEvent } from "react";
import {
  Download,
  KeyRound,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import { useNavigate } from "react-router";
import { DashboardHeader, MiniStatus, Panel } from "../../components/dashboard/ui";
import { Button } from "../../components/common/Button";
import { Field, Input } from "../../components/common/Field";
import { Modal } from "../../components/common/Modal";
import { PageLoader } from "../../components/common/Spinner";
import { useToast } from "../../components/common/Toast";
import { useAuth } from "../../context/AuthContext";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useStudentProfile } from "../../hooks/useStudentProfile";
import { authApi, studentsApi } from "../../services/api";

export function StudentSettingsPage() {
  useDocumentTitle("Settings");
  const { user, updateUser, logout } = useAuth();
  const { student, loading, reload } = useStudentProfile(user?.username);
  const { toast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [accountError, setAccountError] = useState("");
  const [savingAccount, setSavingAccount] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [unpublishOpen, setUnpublishOpen] = useState(false);
  const [unpublishing, setUnpublishing] = useState(false);

  useEffect(() => {
    if (student) {
      setName(student.name);
      setEmail(student.email);
    }
  }, [student]);

  if (loading || !student) return <PageLoader label="Loading settings" />;

  const saveAccount = async (event: FormEvent) => {
    event.preventDefault();
    setAccountError("");
    if (!name.trim()) {
      setAccountError("Your name cannot be empty.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setAccountError("Enter a valid email address.");
      return;
    }
    const nextEmail = email.trim().toLowerCase();
    const emailChanged = nextEmail !== (student.email ?? "").toLowerCase();
    setSavingAccount(true);
    try {
      await studentsApi.update(student.username, { name: name.trim(), email: nextEmail });
      let emailNote = "";
      if (emailChanged) {
        try {
          const result = await authApi.changeEmail(nextEmail);
          emailNote = ` ${result.message}`;
        } catch (emailError) {
          emailNote = ` Sign-in email was not changed: ${
            emailError instanceof Error ? emailError.message : "please try again."
          }`;
        }
      }
      updateUser({ name: name.trim() });
      reload();
      toast({
        title: "Account updated",
        message: `Your name and contact email have been saved.${emailNote}`,
        tone: emailNote.toLowerCase().includes("not changed") ? "info" : "success",
      });
    } catch (error) {
      toast({
        title: "Could not save account",
        message: error instanceof Error ? error.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setSavingAccount(false);
    }
  };

  const savePassword = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordError("");
    if (!currentPassword) {
      setPasswordError("Enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Your new password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("The new passwords do not match.");
      return;
    }
    setSavingPassword(true);
    try {
      const result = await authApi.changePassword({ currentPassword, newPassword });
      toast({ title: "Password updated", message: result.message, tone: "success" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : "Could not update password.");
    } finally {
      setSavingPassword(false);
    }
  };

  const exportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: student,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `sija-nine-${student.username}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast({ title: "Data exported", message: "Your portfolio data was downloaded as JSON.", tone: "success" });
  };

  const unpublish = async () => {
    setUnpublishing(true);
    try {
      await studentsApi.update(student.username, { published: false });
      setUnpublishOpen(false);
      reload();
      toast({
        title: "Portfolio unpublished",
        message: "Your profile is hidden from the public directory.",
        tone: "success",
      });
    } catch (error) {
      toast({
        title: "Could not unpublish",
        message: error instanceof Error ? error.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setUnpublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="Account"
        title="Settings and ownership."
        description="Manage how you sign in, export your data, and decide when your portfolio is public."
      />

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-7">
          <Panel title="Account details" description="Used for sign-in and platform communications.">
            <form onSubmit={saveAccount} className="space-y-4">
              <Field label="Full name" htmlFor="settings-name" required>
                <Input
                  id="settings-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                />
              </Field>
              <Field label="School email" htmlFor="settings-email" required>
                <Input
                  id="settings-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                />
              </Field>
              {accountError && (
                <p className="text-xs font-medium text-signal" role="alert">
                  {accountError}
                </p>
              )}
              <div className="flex items-center justify-between gap-2 border-t border-line pt-4">
                <p className="text-[0.6875rem] text-ink-faint">
                  Changing your email changes your sign-in address.
                </p>
                <Button type="submit" size="sm" loading={savingAccount} iconLeft={<Save size={13} />}>
                  Save account
                </Button>
              </div>
            </form>
          </Panel>

          <Panel title="Password" description="Use at least 8 characters. Your current password is verified before the change.">
            <form onSubmit={savePassword} className="space-y-4">
              <Field label="Current password" htmlFor="settings-current-password" required>
                <Input
                  id="settings-current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  autoComplete="current-password"
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="New password" htmlFor="settings-new-password" required>
                  <Input
                    id="settings-new-password"
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    autoComplete="new-password"
                  />
                </Field>
                <Field label="Confirm password" htmlFor="settings-confirm-password" required>
                  <Input
                    id="settings-confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                  />
                </Field>
              </div>
              {passwordError && (
                <p className="text-xs font-medium text-signal" role="alert">
                  {passwordError}
                </p>
              )}
              <div className="flex justify-end border-t border-line pt-4">
                <Button
                  type="submit"
                  size="sm"
                  loading={savingPassword}
                  iconLeft={<KeyRound size={13} />}
                >
                  Update password
                </Button>
              </div>
            </form>
          </Panel>

          <Panel title="Your data" description="Your portfolio belongs to you.">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center border border-line bg-canvas text-electric">
                  <Download size={15} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-ink">Download portfolio data</p>
                  <p className="mt-0.5 max-w-sm text-[0.6875rem] leading-relaxed text-ink-faint">
                    Exports your profile, projects, theme, and content as a JSON file.
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={exportData} iconLeft={<Download size={13} />}>
                Export
              </Button>
            </div>
          </Panel>
        </div>

        <div className="space-y-6 xl:col-span-5">
          <Panel title="Session">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full border border-line bg-canvas text-ink-soft">
                <UserRound size={17} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{student.name}</p>
                <p className="truncate font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-ink-faint">
                  {user?.role} · /u/{student.username}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 border-t border-line pt-4">
              <ShieldCheck size={14} className="text-emerald-700" />
              <p className="text-[0.6875rem] text-ink-soft">
                Signed in with an invitation-issued account.
              </p>
            </div>
            <Button
              variant="outline"
              className="mt-4 w-full"
              onClick={() => {
                logout();
                navigate("/");
              }}
              iconLeft={<LogOut size={14} />}
            >
              Sign out
            </Button>
          </Panel>

          <Panel title="Portfolio visibility">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-ink">Current status</p>
              <MiniStatus tone={student.published ? "green" : "amber"}>
                {student.published ? "Public" : "Private"}
              </MiniStatus>
            </div>
            <p className="mt-3 text-[0.6875rem] leading-relaxed text-ink-soft">
              {student.published
                ? "Your profile is listed in the directory. Unpublishing keeps all content but hides the page."
                : "Your profile is hidden. You can publish again from the visibility page once you are ready."}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4 w-full"
              onClick={() => navigate("/dashboard/visibility")}
              iconLeft={<Mail size={13} />}
            >
              Visibility settings
            </Button>
          </Panel>

          <section className="border border-signal/25 bg-signal/[0.03] p-5">
            <div className="flex items-center gap-2 text-signal">
              <TriangleAlert size={15} />
              <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em]">
                Careful actions
              </p>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              Unpublishing removes your profile from the public directory immediately. It does
              not delete your account or your projects.
            </p>
            <Button
              variant="danger"
              size="sm"
              className="mt-4"
              disabled={!student.published}
              onClick={() => setUnpublishOpen(true)}
            >
              Unpublish portfolio
            </Button>
          </section>
        </div>
      </div>

      <Modal
        open={unpublishOpen}
        onClose={() => setUnpublishOpen(false)}
        title="Unpublish your portfolio?"
        description="Your profile will disappear from the student directory. All content stays intact."
        size="sm"
      >
        <p className="text-sm leading-relaxed text-ink-soft">
          You can publish again at any time. Direct links will show a private notice instead of
          your portfolio.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setUnpublishOpen(false)}>
            Keep published
          </Button>
          <Button variant="danger" loading={unpublishing} onClick={() => void unpublish()}>
            Unpublish
          </Button>
        </div>
      </Modal>
    </div>
  );
}
