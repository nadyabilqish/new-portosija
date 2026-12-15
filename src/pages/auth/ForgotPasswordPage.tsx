import { useState, type FormEvent } from "react";
import { ArrowRight, MailCheck } from "lucide-react";
import { Link } from "react-router";
import { AuthShell } from "../../components/auth/AuthShell";
import { Button } from "../../components/common/Button";
import { Field, Input } from "../../components/common/Field";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { authApi } from "../../services/api";

export function ForgotPasswordPage() {
  useDocumentTitle("Forgot password");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter the email address linked to your account.");
      return;
    }
    setLoading(true);
    try {
      const result = await authApi.requestPasswordReset(email);
      setMessage(result.message);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Account recovery"
      title={
        <>
          Forgot your
          <br />
          <span className="serif-accent text-electric">password?</span>
        </>
      }
      description="Enter your school email and we will send a secure reset link if an account exists."
      asideStatement={
        <>
          Take a breath.
          <br />
          Then get back
          <br />
          to <span className="text-electric">work.</span>
        </>
      }
      asideNote="Password reset is handled by the authentication service. In this prototype, the flow is simulated without sending an email."
    >
      {message ? (
        <div className="border border-emerald-700/20 bg-emerald-50 p-5">
          <MailCheck size={22} className="text-emerald-700" />
          <p className="mt-4 text-sm font-semibold text-emerald-950">Check your inbox</p>
          <p className="mt-2 text-xs leading-relaxed text-emerald-900/80">{message}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/login"
              className="inline-flex h-10 items-center gap-2 bg-ink px-4 text-xs font-semibold text-canvas transition hover:bg-electric"
            >
              Back to login <ArrowRight size={13} />
            </Link>
            <Link
              to="/reset-password"
              className="inline-flex h-10 items-center border border-emerald-900/20 px-4 text-xs font-semibold text-emerald-950 transition hover:bg-white"
            >
              Open demo reset page
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Email address" htmlFor="forgot-email" required>
            <Input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@student.smkn9bekasi.sch.id"
              autoComplete="email"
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
            iconRight={!loading ? <ArrowRight size={15} /> : undefined}
          >
            Send reset link
          </Button>
        </form>
      )}

      <div className="mt-6 flex items-center justify-between gap-3 text-xs text-ink-soft">
        <span>Remembered it?</span>
        <Link to="/login" className="font-semibold text-ink transition hover:text-electric">
          Return to login →
        </Link>
      </div>
    </AuthShell>
  );
}
