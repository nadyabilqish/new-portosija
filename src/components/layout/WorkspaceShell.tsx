import { useEffect, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";
import { useStudentProfile } from "../../hooks/useStudentProfile";
import { cn } from "../../utils/format";
import { Avatar } from "../common/Avatar";
import { Badge } from "../common/Badge";
import { BrandMark } from "../common/Logo";

export interface WorkspaceLink {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  badge?: string;
}

export interface WorkspaceGroup {
  label?: string;
  links: WorkspaceLink[];
}

interface WorkspaceShellProps {
  kind: "student" | "admin";
  groups: WorkspaceGroup[];
  children: ReactNode;
  previewTo?: string;
  previewLabel?: string;
  status?: {
    label: string;
    value: string;
    tone?: "green" | "amber" | "muted";
  };
}

function pageTitle(groups: WorkspaceGroup[], pathname: string): string {
  const all = groups.flatMap((group) => group.links);
  const sorted = [...all].sort((a, b) => b.to.length - a.to.length);
  const match = sorted.find((link) =>
    link.to === pathname ? true : pathname.startsWith(`${link.to}/`),
  );
  return match?.label ?? (pathname.endsWith("/editor") ? "Portfolio editor" : "Workspace");
}

export function WorkspaceShell({
  kind,
  groups,
  children,
  previewTo,
  previewLabel = "Preview portfolio",
  status,
}: WorkspaceShellProps) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { student } = useStudentProfile(
    user?.role === "student" ? user.username : undefined,
  );

  useBodyScrollLock(open);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const title = pageTitle(groups, location.pathname);
  const isAdmin = kind === "admin";

  const sidebar = (
    <div className="flex h-full flex-col bg-[#111318] text-canvas">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Link to="/" className="flex items-center gap-2.5" aria-label="SIJA Nine home">
          <BrandMark tone="dark" />
          <span className="text-sm font-extrabold tracking-[-0.02em]">SIJA NINE</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="grid size-8 place-items-center text-canvas/60 lg:hidden"
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>

      <div className="border-b border-white/10 px-5 py-4">
        <p className="font-mono text-[0.5rem] uppercase tracking-[0.18em] text-canvas/35">
          {isAdmin ? "Administration" : "Student workspace"}
        </p>
        <p className="mt-1 text-sm font-semibold text-canvas/90">
          {isAdmin ? "Platform console" : "Your portfolio studio"}
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 no-scrollbar" aria-label="Dashboard navigation">
        {groups.map((group, groupIndex) => (
          <div key={group.label ?? groupIndex} className={groupIndex > 0 ? "mt-5" : ""}>
            {group.label && (
              <p className="mb-1.5 px-2 font-mono text-[0.5rem] uppercase tracking-[0.16em] text-canvas/25">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.links.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.to}>
                    <NavLink
                      to={link.to}
                      end={link.end}
                      className={({ isActive }) =>
                        cn(
                          "group flex items-center gap-2.5 rounded-[2px] px-2.5 py-2 text-[0.8125rem] font-medium transition",
                          isActive
                            ? "bg-white/[0.08] text-canvas"
                            : "text-canvas/50 hover:bg-white/[0.04] hover:text-canvas/85",
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span
                            className={cn(
                              "h-4 w-[2px] shrink-0",
                              isActive ? "bg-electric" : "bg-transparent",
                            )}
                          />
                          <Icon size={15} className="shrink-0" />
                          <span className="flex-1">{link.label}</span>
                          {link.badge && (
                            <span className="rounded-full bg-electric px-1.5 py-0.5 font-mono text-[0.5rem] text-white">
                              {link.badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {status && (
        <div className="mx-3 mb-3 border border-white/10 bg-white/[0.03] p-3">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[0.5rem] uppercase tracking-[0.14em] text-canvas/35">
              {status.label}
            </p>
            <span
              className={cn(
                "size-1.5 rounded-full",
                status.tone === "green"
                  ? "bg-emerald-400"
                  : status.tone === "amber"
                    ? "bg-amber-400"
                    : "bg-canvas/30",
              )}
            />
          </div>
          <p className="mt-1.5 text-xs font-semibold text-canvas/80">{status.value}</p>
        </div>
      )}

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 px-1 py-2">
          <Avatar
            src={student?.avatar}
            name={user?.name ?? "User"}
            rounded
            className="size-8 text-[0.6rem]"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-canvas/90">{user?.name}</p>
            <p className="truncate font-mono text-[0.5rem] uppercase tracking-[0.12em] text-canvas/35">
              {isAdmin ? "Administrator" : "Student"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="grid size-7 place-items-center text-canvas/40 transition hover:text-signal"
            aria-label="Sign out"
          >
            <LogOut size={14} />
          </button>
        </div>
        <Link
          to="/"
          className="mt-1 flex items-center justify-between px-1 py-2 text-[0.6875rem] font-medium text-canvas/40 transition hover:text-canvas"
        >
          Back to public site <ExternalLink size={12} />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F1EB]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[16.5rem] lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-navy/50 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            aria-label="Close navigation overlay"
          />
          <div className="absolute inset-y-0 left-0 w-[17rem] animate-fade-in shadow-2xl">{sidebar}</div>
        </div>
      )}

      <div className="lg:pl-[16.5rem]">
        <header className="sticky top-0 z-30 border-b border-line bg-[#F3F1EB]/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="grid size-9 place-items-center border border-line bg-paper text-ink lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={18} />
              </button>
              <div className="flex min-w-0 items-center gap-2">
                <span className="hidden font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint sm:block">
                  {isAdmin ? "Admin" : "Student"}
                </span>
                <ChevronRight size={12} className="hidden text-ink-faint sm:block" />
                <p className="truncate text-sm font-bold tracking-[-0.02em] text-ink">{title}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isAdmin && <Badge tone="dark">Admin access</Badge>}
              {previewTo && (
                <Link
                  to={previewTo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 border border-line bg-paper px-3 text-[0.6875rem] font-semibold text-ink transition hover:border-ink"
                >
                  {previewLabel} <ArrowUpRight size={12} />
                </Link>
              )}
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
