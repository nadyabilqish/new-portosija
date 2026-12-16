import { ArrowLeft, ArrowUpRight, Eye, Lock } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router";
import { BrandMark, Logo } from "../../components/common/Logo";
import { LinkButton } from "../../components/common/Button";
import { PageLoader } from "../../components/common/Spinner";
import { ReportDialog } from "../../components/common/ReportDialog";
import { PortfolioView } from "../../components/portfolio/PortfolioView";
import { useAuth } from "../../context/AuthContext";
import { useApiData } from "../../hooks/useApiData";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { getVisitorId } from "../../lib/visitor";
import { likesApi, projectsApi, studentsApi } from "../../services/api";
import type { LikeSummary, Project, Student } from "../../types";

interface PortfolioPayload {
  student: Student;
  projects: Project[];
  likes: LikeSummary;
}

function PrivatePortfolio({ student }: { student: Student }) {
  const { user } = useAuth();
  const isOwner = user?.username === student.username;

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-line">
        <div className="container-x flex h-20 items-center justify-between">
          <Link to="/" aria-label="SIJA Nine home">
            <Logo />
          </Link>
          <Link
            to="/students"
            className="inline-flex items-center gap-2 text-xs font-semibold text-ink-soft transition hover:text-electric"
          >
            <ArrowLeft size={13} /> Student directory
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-20">
        <div className="w-full max-w-lg text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-line bg-paper text-ink-soft">
            <Lock size={22} />
          </span>
          <p className="label mt-8 text-ink-faint">Private draft</p>
          <h1 className="mt-4 text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1] tracking-[-0.045em] text-ink">
            This portfolio is
            <br />
            <span className="serif-accent text-electric">not public yet.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-sm text-sm leading-relaxed text-ink-soft">
            {student.name.split(" ")[0]} is still shaping this page. The portfolio is saved as a
            private draft and will appear in the directory once it is published.
          </p>
          {isOwner ? (
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <LinkButton to="/dashboard/visibility" iconRight={<ArrowUpRight size={14} />}>
                Manage visibility
              </LinkButton>
              <LinkButton
                to={`/u/${student.username}?preview=1`}
                variant="outline"
                iconLeft={<Eye size={14} />}
              >
                Preview draft
              </LinkButton>
            </div>
          ) : (
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <LinkButton to="/students">Explore other students</LinkButton>
              <LinkButton to="/login" variant="outline">
                Sign in
              </LinkButton>
            </div>
          )}
          <p className="mt-10 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-ink-faint">
            SIJA Nine · individual portfolio
          </p>
        </div>
      </main>
    </div>
  );
}

export function StudentPortfolioPage() {
  const { username = "" } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const { data, loading, error } = useApiData<PortfolioPayload>(async () => {
    const student = await studentsApi.getByUsername(username);
    const projects = await projectsApi.listForStudent(student.id);
    const likes = await likesApi.summary({
      portfolioId: student.id,
      projectIds: projects.map((project) => project.id),
      userId: user?.id,
      visitorId: getVisitorId(),
    });
    return { student, projects, likes };
  }, `portfolio-${username}-${user?.id ?? "guest"}`);

  useDocumentTitle(data ? `${data.student.name} — Portfolio` : "Student portfolio");

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas">
        <PageLoader label="Loading portfolio" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-5 text-center">
        <BrandMark />
        <h1 className="mt-8 text-4xl font-bold tracking-[-0.04em] text-ink">Portfolio not found</h1>
        <p className="mt-3 max-w-sm text-sm text-ink-soft">
          The student you are looking for may have changed their username or removed their
          portfolio.
        </p>
        <LinkButton to="/students" className="mt-7">
          Back to the directory
        </LinkButton>
      </div>
    );
  }

  const { student, projects, likes } = data;
  const preview = searchParams.get("preview") === "1";
  const canPreview = Boolean(
    user && (user.username === student.username || user.role === "admin"),
  );

  if (!student.published && !(preview && canPreview)) {
    return <PrivatePortfolio student={student} />;
  }

  return (
    <div className="relative min-h-screen">
      {!student.published && preview && canPreview && (
        <div className="fixed left-1/2 top-3 z-50 -translate-x-1/2 border border-amber-300 bg-amber-50 px-3 py-1.5 text-[0.625rem] font-semibold text-amber-900 shadow-sm">
          Private draft preview · only you can see this
        </div>
      )}
      <PortfolioView
        student={student}
        theme={student.theme}
        projects={projects}
        likes={likes}
        footerActions={
          <>
            <Link
              to="/students"
              className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-[0.6875rem] font-semibold transition hover:opacity-70"
            >
              <ArrowLeft size={13} /> SIJA Nine directory
            </Link>
            {user?.role === "admin" && (
              <Link
                to="/admin/students"
                className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-[0.6875rem] font-semibold transition hover:opacity-70"
              >
                Admin view
              </Link>
            )}
            <ReportDialog
              targetType="portfolio"
              targetName={student.name}
              targetUrl={`/u/${student.username}`}
              className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-[0.6875rem] font-semibold transition hover:opacity-70"
            />
          </>
        }
      />
    </div>
  );
}
