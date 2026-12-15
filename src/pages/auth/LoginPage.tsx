import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, CircleCheck, Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { AuthShell } from "../../components/auth/AuthShell";
import { Button } from "../../components/common/Button";
import { Field, Input } from "../../components/common/Field";
import { useAuth } from "../../context/AuthContext";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";

const studentDemo = {
  email: "alya.putri@student.smkn9bekasi.sch.id",
  password: "demo1234",
};

const adminDemo = {
  email: "admin@smkn9bekasi.sch.id",
  password: "demo1234",
};

export function LoginPage() {
  useDocumentTitle("Login");
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, login } = useAuth();

  const [email, setEmail] = useState(params.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const registered = params.get("registered") === "1";
  const from = (location.state as { from?: string } | null)?.from;

  useEffect(() => {
    if (!user) return;
    navigate(user.role === "admin" ? "/admin" : "/dashboard", { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your email and password to continue.");
      return;
    }
    setLoading(true);
    try {
      const signedIn = await login(email, password);
      const fallback = signedIn.role === "admin" ? "/admin" : "/dashboard";
      navigate(from && from !== "/login" ? from : fallback, { replace: true });
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Student & admin access"
      title={
        <>
          Welcome back
          <br />
          to the <span className="serif-accent text-electric">studio.</span>
        </>
      }
      description="Sign in to manage your portfolio, projects, and published work."
      asideStatement={
        <>
          The work is the
          <br />
          <span className="text-electric">point.</span>
        </>
      }
      asideNote="Every portfolio on this platform belongs to a student. Sign in to shape yours, or use an administrator account to review the platform."
    >
      {registered && (
        <div className="mb-5 flex items-start gap-2.5 border border-emerald-700/20 bg-emerald-50 px-3.5 py-3 text-xs leading-relaxed text-emerald-900">
          <CircleCheck size={15} className="mt-0.5 shrink-0" />
          Invitation accepted. Your account is ready — sign in to open your dashboard.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field label="Email address" htmlFor="login-email" required>
          <Input
            id="login-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@student.smkn9bekasi.sch.id"
            autoComplete="email"
            invalid={Boolean(error)}
          />
        </Field>

        <Field
          label="Password"
          htmlFor="login-password"
          required
          hint={
            <Link
              to="/forgot-password"
              className="font-medium text-electric-dark transition hover:text-ink"
            >
              Forgot password?
            </Link>
          }
        >
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              invalid={Boolean(error)}
              className="pr-11"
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
          Sign in
        </Button>
      </form>

      <div className="mt-5 border border-line bg-paper p-4">
        <div className="flex items-center gap-2">
          <KeyRound size={13} className="text-electric" />
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
            Demo accounts
          </p>
        </div>
        <p className="mt-2 text-[0.6875rem] leading-relaxed text-ink-soft">
          Authentication is mocked in this frontend prototype. Fill the form with a demo
          account:
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEmail(studentDemo.email);
              setPassword(studentDemo.password);
              setError("");
            }}
          >
            Use student demo
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEmail(adminDemo.email);
              setPassword(adminDemo.password);
              setError("");
            }}
          >
            Use admin demo
          </Button>
        </div>
        <div className="mt-3 grid gap-1 font-mono text-[0.5625rem] text-ink-faint">
          <span>student · {studentDemo.email}</span>
          <span>admin · {adminDemo.email}</span>
          <span>password · demo1234</span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck size={13} className="text-emerald-700" /> Invitation-only platform
        </span>
        <Link to="/register" className="font-semibold text-ink transition hover:text-electric">
          Have an invitation? Register →
        </Link>
      </div>
    </AuthShell>
  );
}
