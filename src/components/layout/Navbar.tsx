import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Search, X } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router";
import { navItems, loginItem, type NavItem } from "../../config/nav";
import { useAuth } from "../../context/AuthContext";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";
import { useStudentProfile } from "../../hooks/useStudentProfile";
import { cn } from "../../utils/format";
import { Avatar } from "../common/Avatar";
import { BrandMark } from "../common/Logo";
import { SearchDialog } from "./SearchDialog";
import websiteLogo from "../../assets/logowebportfolio.png";
import { useT } from "../../i18n";

interface PillRect {
  left: number;
  width: number;
}

function isItemActive(item: NavItem, pathname: string): boolean {
  return item.end
    ? pathname === item.to
    : pathname === item.to || pathname.startsWith(`${item.to}/`);
}

export function Navbar() {
  const { t, language, setLanguage } = useT();

const navLabels: Record<string, string> = {
  "/": t("nav.home"),
  "/students": t("nav.studentsShort"),
  "/projects": t("nav.projectsShort"),
  "/leaderboard": t("nav.leaderboard"),
  "/about": t("nav.aboutShort"),
};

const languageButton = (
  <button
    type="button"
    onClick={() => setLanguage(language === "en" ? "id" : "en")}
    aria-label={t("nav.languageSwitch")}
    className="min-h-11 shrink-0 rounded-lg border border-line bg-canvas px-3 text-xs font-bold text-ink"
  >
    {language === "en" ? "EN" : "ID"}
  </button>
);
  const [compact, setCompact] = useState(false);
  const [dockHidden, setDockHidden] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [pill, setPill] = useState<PillRect | null>(null);
  const location = useLocation();
  const { user, logout } = useAuth();
  const { student } = useStudentProfile(
    user?.role === "student" ? user.username : undefined,
  );
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const quickLaunchRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const searchReturnFocusRef = useRef<HTMLElement | null>(null);
  const lastScrollY = useRef(0);
  const rafRef = useRef(0);
  const sidebarEntry = user?.role === "admin" ? "/admin" : "/dashboard";

  useBodyScrollLock(sheetOpen);

  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    quickLaunchRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setSheetOpen(false);
        quickLaunchRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const nodes = sheetRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!nodes || nodes.length === 0) return;
      const focusable = Array.from(nodes).filter((node) => node.offsetParent !== null);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [sheetOpen]);

  const mobileItems = navItems.filter((item) => item.to !== "/about");
  const activeIndex = navItems.findIndex((item) => isItemActive(item, location.pathname));
  const currentPage =
    activeIndex >= 0 ? navItems[activeIndex].label : location.pathname === loginItem.to ? loginItem.label : "SIJA Nine";

  useEffect(() => {
    const onScroll = () => {
      if (rafRef.current) return;
      rafRef.current = window.requestAnimationFrame(() => {
        const y = window.scrollY;
        setCompact((current) => (y > 80 ? true : y < 40 ? false : current));

        const delta = y - lastScrollY.current;
        if (y < 96) {
          setDockHidden(false);
        } else if (Math.abs(delta) > 8) {
          setDockHidden(delta > 0);
        }
        lastScrollY.current = y;
        rafRef.current = 0;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;
    sheetRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
  }, [sheetOpen]);

  useEffect(() => {
    const target = hovered ?? activeIndex;
    const update = () => {
      const element = linkRefs.current[target];
      if (!element) {
        setPill(null);
        return;
      }
      setPill({ left: element.offsetLeft, width: element.offsetWidth });
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [hovered, activeIndex, compact, location.pathname]);

  const showHoverPill = hovered !== null && hovered !== activeIndex;

  const loginControl = user ? (
    <div className="relative">
      <button
        type="button"
        onClick={() => setAccountOpen((value) => !value)}
        className="flex h-9 items-center gap-1.5 rounded-lg px-1.5 text-ink transition hover:bg-canvas"
        aria-expanded={accountOpen}
        aria-haspopup="menu"
        aria-label="Open account menu"
      >
        <Avatar src={student?.avatar} name={user.name} rounded className="size-7 text-[0.6rem]" />
        <span className={cn("hidden text-xs font-semibold xl:block", compact && "xl:hidden")}>
          {user.name.split(" ")[0]}
        </span>
        <ChevronDown size={13} className="hidden text-ink-faint xl:block" />
      </button>
      {accountOpen && (
        <div
          role="menu"
          className="absolute right-0 top-11 w-56 rounded-xl border border-line bg-paper p-2 shadow-xl"
        >
          <div className="border-b border-line px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
            <p className="mt-0.5 truncate text-[0.6875rem] capitalize text-ink-faint">
              {user.role} account
            </p>
          </div>
          <Link
            to={sidebarEntry}
            role="menuitem"
            onClick={() => setAccountOpen(false)}
            className="mt-1 flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-ink transition hover:bg-canvas"
          >
            {user.role === "admin" ? "Admin dashboard" : "Student dashboard"}
          </Link>
          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              logout();
            }}
            role="menuitem"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-signal transition hover:bg-canvas"
          >
            <LogOut size={13} /> Sign out
          </button>
        </div>
      )}
    </div>
  ) : (
    <Link
      to={loginItem.to}
      className="inline-flex h-9 items-center rounded-lg bg-ink px-3.5 text-xs font-semibold text-canvas transition hover:bg-electric"
    >
      {loginItem.label}
    </Link>
  );

  return (
    <>
      <a
        href="#main-content"
        className="fixed left-3 top-3 z-[100] -translate-y-20 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-canvas transition focus:translate-y-0"
      >
        Skip to content
      </a>

      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 hidden justify-center px-4 lg:flex">
        <div className="pointer-events-auto flex h-14 items-center gap-2 rounded-xl border border-line bg-paper/95 px-2 shadow-[0_12px_38px_rgba(11,16,38,0.10)] backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
          <Link to="/" className="flex shrink-0 items-center gap-2 rounded-lg px-1.5 py-1">
          <img src={websiteLogo} alt="" className="size-8 shrink-0 object-contain" />
          <span className="whitespace-nowrap text-sm font-bold tracking-[-0.02em] text-ink">
           SIJA<sup className="ml-0.5 text-[0.65em] font-extrabold leading-none">8th</sup>
          </span>
          </Link>

          <span
            className={cn(
              "overflow-hidden whitespace-nowrap text-[0.8125rem] font-semibold text-ink-soft transition-[max-width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              compact ? "max-w-[9rem] opacity-100" : "max-w-0 opacity-0",
            )}
            aria-hidden={!compact}
          >
            {currentPage}
          </span>

          <span className="mx-0.5 h-5 w-px shrink-0 bg-line" />

          <nav
            aria-label="Main"
            onMouseLeave={() => setHovered(null)}
            className="relative ml-1 flex items-center gap-0.5"
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0 rounded-lg bg-ink/[0.06] transition-[left,width,opacity] duration-[250ms] ease-out"
              style={{
                left: pill?.left ?? 0,
                width: pill?.width ?? 0,
                opacity: showHoverPill ? 1 : 0,
              }}
            />
            {navItems.map((item, index) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                ref={(element) => {
                  linkRefs.current[index] = element;
                }}
                onMouseEnter={() => setHovered(index)}
                className={({ isActive }) =>
                  cn(
                    "relative z-10 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors duration-200",
                    isActive ? "bg-electric-dark text-white" : "text-ink hover:text-ink",
                  )
                }
              >
                  {navLabels[item.to] ?? item.label}
                </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => {
              searchReturnFocusRef.current = null;
              setSearchOpen(true);
            }}
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            aria-label="Search students, projects, and pages"
            className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-line bg-canvas px-3 text-left text-xs font-medium text-ink-soft transition hover:border-ink/30 hover:text-ink"
          >
            <Search size={15} className="shrink-0 text-ink-faint" />
            <span
              className={cn(
                "overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-300",
                compact ? "max-w-0 opacity-0" : "max-w-[11rem] opacity-100",
              )}
            >
              Search students, projects…
            </span>
          </button>
          {languageButton}
          {loginControl}
        </div>
      </header>

      <div
        className={cn(
          "fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-[60] transition-transform duration-300 ease-out lg:hidden",
          dockHidden && !sheetOpen && "translate-y-[calc(100%+1.5rem)]",
        )}
      >
        {sheetOpen && (
          <button
            type="button"
            onClick={closeSheet}
            className="fixed inset-0 z-0 cursor-default bg-navy/35 backdrop-blur-[1px]"
            aria-label="Close quick launch"
            tabIndex={-1}
          />
        )}

        {sheetOpen && (
          <div
            id="quick-launch"
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label="Quick launch"
            className="absolute inset-x-0 bottom-[calc(100%+0.75rem)] z-10 rounded-2xl border border-line bg-paper p-4 shadow-[0_24px_70px_rgba(11,16,38,0.28)]"
          >
            <div className="flex items-center justify-between">
              <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-ink-faint">
                Quick launch
              </p>
              <button
                type="button"
                onClick={closeSheet}
                className="grid size-8 place-items-center rounded-lg text-ink-faint transition hover:bg-canvas hover:text-ink"
                aria-label="Close quick launch"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {navItems.map((item, index) => {
                const Icon = item.icon;
                const tones = ["bg-electric-dark", "bg-navy", "bg-signal", "bg-navy-soft"];
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setSheetOpen(false)}
                    className={cn(
                      "flex min-h-20 flex-col justify-between rounded-xl p-3 text-white transition hover:-translate-y-0.5",
                      tones[index],
                    )}
                  >
                    <Icon size={18} />
                    <span className="text-sm font-semibold">{item.shortLabel}</span>
                  </Link>
                );
              })}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  searchReturnFocusRef.current = quickLaunchRef.current;
                  setSheetOpen(false);
                  setSearchOpen(true);
                }}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-line bg-canvas text-xs font-semibold text-ink transition hover:border-ink"
              >
                <Search size={15} /> Search
              </button>
              {user ? (
                <Link
                  to={sidebarEntry}
                  onClick={() => setSheetOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-ink text-xs font-semibold text-canvas transition hover:bg-electric"
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  to={loginItem.to}
                  onClick={() => setSheetOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-ink text-xs font-semibold text-canvas transition hover:bg-electric"
                >
                  {loginItem.label}
                </Link>
              )}
            </div>
          </div>
        )}

        <nav
          aria-label="Mobile main navigation"
          className="relative z-10 flex items-center justify-between gap-1 rounded-2xl bg-navy p-2 shadow-[0_18px_50px_rgba(11,16,38,0.35)]"
        >
          {mobileItems.slice(0, 2).map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item, location.pathname);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                aria-label={item.label}
                className={cn(
                  "flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-[13px] font-medium transition-all duration-300",
                  active
                    ? "bg-electric-dark px-3 text-white"
                    : "w-11 text-canvas/75 hover:bg-white/10 hover:text-canvas",
                )}
              >
                <Icon size={20} className="shrink-0" />
                <span
                  className={cn(
                    "overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-300",
                    active ? "max-w-[5.5rem] opacity-100" : "max-w-0 opacity-0",
                  )}
                >
                  {item.shortLabel}
                </span>
              </NavLink>
            );
          })}

          <button
            type="button"
            ref={quickLaunchRef}
            onClick={() => setSheetOpen((value) => !value)}
            aria-expanded={sheetOpen}
            aria-controls="quick-launch"
            aria-haspopup="dialog"
            aria-label={sheetOpen ? "Close quick launch" : "Open quick launch"}
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 transition hover:bg-white/15"
          >
            <span className="scale-75">
              <BrandMark tone="dark" />
            </span>
          </button>

          {mobileItems.slice(2).map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item, location.pathname);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                aria-label={item.label}
                className={cn(
                  "flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-[13px] font-medium transition-all duration-300",
                  active
                    ? "bg-electric-dark px-3 text-white"
                    : "w-11 text-canvas/75 hover:bg-white/10 hover:text-canvas",
                )}
              >
                <Icon size={20} className="shrink-0" />
                <span
                  className={cn(
                    "overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-300",
                    active ? "max-w-[5.5rem] opacity-100" : "max-w-0 opacity-0",
                  )}
                >
                  {item.shortLabel}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {searchOpen && (
        <SearchDialog
          open
          onClose={closeSearch}
          returnFocusRef={searchReturnFocusRef}
        />
      )}
    </>
  );
}
