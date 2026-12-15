import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { BrandMark } from "../../components/common/Logo";
import { LinkButton } from "../../components/common/Button";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";

export function NotFoundPage() {
  useDocumentTitle("Page not found");

  return (
    <div className="container-wide flex min-h-[70vh] flex-col justify-center py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="label flex items-center gap-3 text-ink-faint">
            <BrandMark />
            <span>Error / 404</span>
          </p>
          <h1 className="mt-6 text-[clamp(6rem,20vw,18rem)] font-extrabold leading-[0.7] tracking-[-0.08em] text-ink">
            4<span className="serif-accent text-electric">0</span>4
          </h1>
          <h2 className="mt-8 text-2xl font-bold tracking-[-0.03em] text-ink">
            This page is not part of the portfolio.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
            The link may be outdated, or the page may have moved. The directory and project
            index are still here.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
          <LinkButton to="/" iconLeft={<ArrowLeft size={14} />}>
            Back home
          </LinkButton>
          <LinkButton to="/students" variant="outline" iconRight={<ArrowUpRight size={14} />}>
            Discover students
          </LinkButton>
        </div>
      </div>
      <div className="mt-16 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
        <Link to="/projects" className="transition hover:text-electric">
          Projects
        </Link>
        <Link to="/about" className="transition hover:text-electric">
          About
        </Link>
        <Link to="/login" className="transition hover:text-electric">
          Login
        </Link>
        <span>SIJA Nine · SMK Negeri 9 Bekasi</span>
      </div>
    </div>
  );
}
