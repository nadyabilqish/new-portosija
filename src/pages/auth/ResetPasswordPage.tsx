import { useState, type FormEvent } from "react";
import { ArrowRight, CircleCheck, Eye, EyeOff, KeyRound } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { AuthShell } from "../../components/auth/AuthShell";
import { Button } from "../../components/common/Button";
import { Field, Input } from "../../components/common/Field";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { authApi } from "../../services/api";

export function ResetPasswordPage() {
  useDocumentTitle("Reset password");
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get("token") ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (token.trim().length < 6) {
      setError("Enter the reset token from your email.");
      return;
    }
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
      const result = await authApi.resetPassword(token, password);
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
      description="Use the reset token from your email, then choose a password you have not used before."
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
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field
            label="Reset token"
            htmlFor="reset-token"
            hint="From your email link"
            required
          >
            <Input
              id="reset-token"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              placeholder="Paste your reset token"
              className="font-mono text-xs"
              autoComplete="off"
              invalid={Boolean(error)}
            />
          </Field>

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

      <p className="mt-4 text-[0.6875rem] leading-relaxed text-ink-faint">
        Demo mode: any token of 6 or more characters is accepted, and no real password is
        changed.
      </p>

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
