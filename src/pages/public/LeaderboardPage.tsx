import { ArrowUpRight, Heart, Medal, Trophy } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router";
import { Avatar } from "../../components/common/Avatar";
import { LinkButton } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import { PageLoader } from "../../components/common/Spinner";
import { useApiData } from "../../hooks/useApiData";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { likesApi } from "../../services/api";
import type { LeaderboardEntry } from "../../types";
import { cn } from "../../utils/format";

function PodiumCard({ entry }: { entry: LeaderboardEntry }) {
  return (
    <Link
      to={`/u/${entry.username}`}
      className={cn(
        "group relative flex h-full flex-col border bg-paper p-5 transition hover:-translate-y-0.5 hover:border-ink/30 sm:p-6",
        entry.rank === 1 ? "border-electric/40" : "border-line",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span
          className={cn(
            "grid size-9 place-items-center border font-mono text-[0.6875rem] font-bold",
            entry.rank === 1
              ? "border-electric-dark bg-electric-dark text-white"
              : "border-line bg-canvas text-ink-soft",
          )}
        >
          {String(entry.rank).padStart(2, "0")}
        </span>
        {entry.rank === 1 ? (
          <Trophy size={20} className="text-electric" />
        ) : (
          <Medal size={19} className="text-ink-faint" />
        )}
      </div>
      <Avatar
        src={entry.avatar}
        name={entry.name}
        rounded
        className="mt-6 size-16 ring-4 ring-canvas sm:size-20"
      />
      <h2 className="mt-4 text-xl font-bold leading-tight tracking-[-0.03em] text-ink group-hover:text-electric sm:text-2xl">
        {entry.name}
      </h2>
      <p className="mt-1 text-xs text-ink-faint">{entry.areas.join(" · ")}</p>
      <div className="mt-auto flex items-end justify-between gap-4 border-t border-line pt-4">
        <span className="inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold text-signal">
          <Heart size={13} fill="currentColor" /> {entry.totalLikes} likes
        </span>
        <span className="inline-flex items-center gap-1 text-[0.625rem] font-semibold text-ink-faint">
          Portfolio <ArrowUpRight size={12} />
        </span>
      </div>
    </Link>
  );
}

export function LeaderboardPage() {
  useDocumentTitle("Leaderboard");
  const { data, loading, error, reload } = useApiData(
    () => likesApi.leaderboard(),
    "public-leaderboard",
  );

  useEffect(() => {
    const handle = () => reload();
    window.addEventListener("sija:data-changed", handle);
    return () => window.removeEventListener("sija:data-changed", handle);
  }, [reload]);

  const entries = data ?? [];
  const totalLikes = entries.reduce((sum, entry) => sum + entry.totalLikes, 0);
  const podium = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <>
      <section className="border-b border-line">
        <div className="container-wide pb-12 pt-12 sm:pb-16 sm:pt-16">
          <p className="label flex items-center gap-3 text-ink-faint">
            <span className="text-electric-dark">Community ranking</span>
            <span className="h-px w-8 bg-ink/20" />
            Likes across portfolios &amp; projects
          </p>
          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="display-lg text-ink">
                The most
                <br />
                <span className="serif-accent text-electric">appreciated work.</span>
              </h1>
            </div>
            <div className="lg:col-span-4 lg:justify-self-end">
              <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
                Every like comes from a signed-in account and counts once per portfolio or
                project. Rankings combine both totals, refreshed as the community responds.
              </p>
              {!loading && !error && (
                <div className="mt-5 flex flex-wrap gap-5 border-t border-line pt-4">
                  <div>
                    <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
                      Likes counted
                    </p>
                    <p className="mt-1 text-2xl font-bold tracking-[-0.04em] text-ink">
                      {totalLikes}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
                      Portfolios ranked
                    </p>
                    <p className="mt-1 text-2xl font-bold tracking-[-0.04em] text-ink">
                      {entries.length}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="container-wide py-12 sm:py-16">
        {loading ? (
          <PageLoader label="Counting likes" />
        ) : error ? (
          <EmptyState
            title="Ranking unavailable"
            description="The leaderboard could not be loaded right now. Try again in a moment."
            action={<LinkButton to="/students">Browse students</LinkButton>}
          />
        ) : entries.length === 0 ? (
          <EmptyState
            title="No likes yet"
            description="The ranking will appear once visitors start appreciating student portfolios and projects."
            action={<LinkButton to="/students">Find a portfolio</LinkButton>}
          />
        ) : (
          <>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="label text-ink-faint">01 / Top three</p>
                <h2 className="mt-2 text-[clamp(1.8rem,4vw,2.75rem)] font-bold tracking-[-0.04em] text-ink">
                  Leading the generation.
                </h2>
              </div>
              <span className="hidden font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint sm:block">
                Rank · portfolio + project likes
              </span>
            </div>

            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {podium.map((entry) => (
                <PodiumCard key={entry.studentId} entry={entry} />
              ))}
            </div>

            <div className="mt-14">
              <p className="label text-ink-faint">02 / Full ranking</p>
              <ol className="mt-5 border-t border-line">
                {entries.map((entry) => (
                  <li key={entry.studentId} className="border-b border-line">
                    <Link
                      to={`/u/${entry.username}`}
                      className="group grid grid-cols-[2.5rem_auto_1fr_auto] items-center gap-3 py-3.5 transition sm:grid-cols-[3.5rem_auto_1fr_auto] sm:gap-5 sm:py-4"
                    >
                      <span
                        className={cn(
                          "font-mono text-sm font-bold tabular-nums",
                          entry.rank <= 3 ? "text-electric-dark" : "text-ink-faint",
                        )}
                      >
                        {String(entry.rank).padStart(2, "0")}
                      </span>
                      <Avatar
                        src={entry.avatar}
                        name={entry.name}
                        rounded
                        className="size-10 ring-2 ring-canvas sm:size-12"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold tracking-[-0.02em] text-ink transition group-hover:text-electric sm:text-base">
                          {entry.name}
                        </p>
                        <p className="truncate text-[0.6875rem] text-ink-faint">
                          {entry.areas.join(" · ")} · {entry.portfolioLikes} portfolio ·{" "}
                          {entry.projectLikes} project
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold tabular-nums text-ink sm:text-base">
                        <Heart
                          size={14}
                          className={entry.rank <= 3 ? "text-signal" : "text-ink-faint"}
                          fill={entry.rank <= 3 ? "currentColor" : "none"}
                        />
                        {entry.totalLikes}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>

            <p className="mt-8 max-w-xl text-xs leading-relaxed text-ink-faint">
              {rest.length} more portfolios follow the podium. Rankings are calculated from
              recorded likes only — one like per signed-in account per portfolio or project.
            </p>
          </>
        )}
      </section>
    </>
  );
}
