import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, TicketCheck } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { AuthShell } from "../../components/auth/AuthShell";
import { Button } from "../../components/common/Button";
import { Field, Input } from "../../components/common/Field";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { authApi } from "../../services/api";
import { cn } from "../../utils/format";

const demoCode = "SIJA-2026-DEMO1";

function passwordScore(password: string): number {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

export function RegisterPage() {
  useDocumentTitle("Register with invitation");
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const score = useMemo(() => passwordScore(password), [password]);
  const strengthLabel = ["Too weak", "Weak", "Fair", "Good", "Strong"][score];

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !password || !inviteCode.trim()) {
      setError("Complete all required fields, including your invitation code.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Your password must be at least 8 characters long.");
      return;
    }
    if (password !== confirm) {
      setError("The passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await authApi.register({ name, email, password, inviteCode });
      navigate(`/login?registered=1&email=${encodeURIComponent(email)}`);
    } catch (registerError) {
      setError(registerError instanceof Error ? registerError.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Invitation-based registration"
      title={
        <>
          Claim your
          <br />
          place in the <span className="serif-accent text-electric">generation.</span>
        </>
      }
      description="Registration is reserved for invited SIJA students. Use the invitation code sent to your school email."
      asideStatement={
        <>
          Your work
          <br />
          deserves a<br />
          <span className="text-electric">home.</span>
        </>
      }
      asideNote="Once invited, you can publish projects, customise your portfolio, and decide when your page becomes public."
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Full name" htmlFor="register-name" required>
          <Input
            id="register-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your full name"
            autoComplete="name"
            invalid={Boolean(error)}
          />
        </Field>

        <Field label="School email" htmlFor="register-email" required>
          <Input
            id="register-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@student.smkn9bekasi.sch.id"
            autoComplete="email"
            invalid={Boolean(error)}
          />
        </Field>

        <Field
          label="Invitation code"
          htmlFor="register-code"
          required
          hint={
            <button
              type="button"
              onClick={() => setInviteCode(demoCode)}
              className="font-medium text-electric-dark transition hover:text-ink"
            >
              Use demo code
            </button>
          }
        >
          <div className="relative">
            <Input
              id="register-code"
              value={inviteCode}
              onChange={(event) => setInviteCode(event.target.value.toUpperCase())}
              placeholder="SIJA-2026-XXXXXX"
              className="pr-10 font-mono uppercase tracking-wider"
              autoComplete="off"
              invalid={Boolean(error)}
            />
            <TicketCheck
              size={16}
              className="pointer-events-none absolute right-3 top-3.5 text-ink-faint"
            />
          </div>
        </Field>

        <Field
          label="Password"
          htmlFor="register-password"
          required
          hint={password ? strengthLabel : "At least 8 characters"}
        >
          <div className="relative">
            <Input
              id="register-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Create a password"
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

        {password && (
          <div className="flex gap-1" aria-hidden="true">
            {[0, 1, 2, 3].map((bar) => (
              <span
                key={bar}
                className={cn(
                  "h-1 flex-1 transition-colors",
                  bar < score ? "bg-electric" : "bg-line",
                )}
              />
            ))}
          </div>
        )}

        <Field label="Confirm password" htmlFor="register-confirm" required>
          <Input
            id="register-confirm"
            type={showPassword ? "text" : "password"}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            placeholder="Repeat your password"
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
          loading={submitting}
          iconRight={!submitting ? <ArrowRight size={15} /> : undefined}
        >
          Create account
        </Button>
      </form>

      <p className="mt-4 text-[0.6875rem] leading-relaxed text-ink-faint">
        Demo invitation code: <span className="font-mono text-ink">SIJA-2026-DEMO1</span>. In
        production, codes are single-use and issued by a platform administrator.
      </p>

      <div className="mt-6 flex items-center justify-between gap-3 text-xs text-ink-soft">
        <span>Already have an account?</span>
        <Link to="/login" className="font-semibold text-ink transition hover:text-electric">
          Sign in →
        </Link>
      </div>
    </AuthShell>
  );
}
