import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, CircleCheck, Eye, EyeOff, KeyRound } from "lucide-react";
import { Link } from "react-router";
import { AuthShell } from "../../components/auth/AuthShell";
import { Button } from "../../components/common/Button";
import { Field, Input } from "../../components/common/Field";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { supabase } from "../../lib/supabase";
import { authApi } from "../../services/api";

export function ResetPasswordPage() {
  useDocumentTitle("Reset password");
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const linkLooksLikeRecovery =
      window.location.hash.includes("type=recovery") ||
      window.location.search.includes("type=recovery");

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY") {
        setReady(true);
        setChecking(false);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session && linkLooksLikeRecovery) setReady(true);
      setChecking(false);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Your new password must be at least 8 characters long.");
      return;
    }
    if (password !== confirm) {
      setError("The passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const result = await authApi.resetPassword(password);
      setMessage(result.message);
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : "Reset failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Choose a new password"
      title={
        <>
          Set a new
          <br />
          <span className="serif-accent text-electric">password.</span>
        </>
      }
      description="Open the reset link from your email, then choose a password you have not used before."
      asideStatement={
        <>
          A clean slate,
          <br />
          with all your
          <br />
          work <span className="text-electric">intact.</span>
        </>
      }
      asideNote="Your portfolio, projects, and published work remain unchanged when you reset your password."
    >
      {message ? (
        <div className="border border-emerald-700/20 bg-emerald-50 p-5">
          <CircleCheck size={22} className="text-emerald-700" />
          <p className="mt-4 text-sm font-semibold text-emerald-950">Password updated</p>
          <p className="mt-2 text-xs leading-relaxed text-emerald-900/80">{message}</p>
          <Link
            to="/login"
            className="mt-6 inline-flex h-10 items-center gap-2 bg-ink px-4 text-xs font-semibold text-canvas transition hover:bg-electric"
          >
            Continue to login <ArrowRight size={13} />
          </Link>
        </div>
      ) : checking ? (
        <p className="text-sm text-ink-soft">Checking your reset link…</p>
      ) : !ready ? (
        <div className="border border-signal/25 bg-signal/[0.03] p-5">
          <p className="text-sm font-semibold text-ink">This reset link is invalid or expired.</p>
          <p className="mt-2 text-xs leading-relaxed text-ink-soft">
            Request a new password reset email and use the newest link.
          </p>
          <Link
            to="/forgot-password"
            className="mt-5 inline-flex h-10 items-center gap-2 bg-ink px-4 text-xs font-semibold text-canvas transition hover:bg-electric"
          >
            Request a new link <ArrowRight size={13} />
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="New password" htmlFor="reset-password" required>
            <div className="relative">
              <Input
                id="reset-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                className="pr-11"
                invalid={Boolean(error)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-0 top-0 grid h-11 w-11 place-items-center text-ink-faint transition hover:text-ink"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </Field>

          <Field label="Confirm new password" htmlFor="reset-confirm" required>
            <Input
              id="reset-confirm"
              type={showPassword ? "text" : "password"}
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              placeholder="Repeat your new password"
              autoComplete="new-password"
              invalid={Boolean(error)}
            />
          </Field>

          {error && (
            <p className="text-xs font-medium text-signal" role="alert">
              {error}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={loading}
            iconLeft={<KeyRound size={15} />}
          >
            Reset password
          </Button>
        </form>
      )}

      <div className="mt-6 flex items-center justify-between gap-3 text-xs text-ink-soft">
        <span>Need a new link?</span>
        <Link
          to="/forgot-password"
          className="font-semibold text-ink transition hover:text-electric"
        >
          Request another →
        </Link>
      </div>
    </AuthShell>
  );
}