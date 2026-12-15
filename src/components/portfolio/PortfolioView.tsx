import { ArrowUpRight, Cake, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router";
import type { CSSProperties, ReactNode } from "react";
import type { LikeSummary, PortfolioTheme, Project, SocialLink, Student } from "../../types";
import {
  calculateAge,
  cn,
  defaultPrivacy,
  formatDate,
  isDataUrl,
  readableAccent,
  safeExternalUrl,
} from "../../utils/format";
import { Avatar } from "../common/Avatar";
import { LikeButton } from "../common/LikeButton";
import { ProjectCover } from "../project/ProjectCover";

interface PortfolioViewProps {
  student: Student;
  theme: PortfolioTheme;
  projects: Project[];
  likes?: LikeSummary | null;
  className?: string;
  footerActions?: ReactNode;
}

function handleUrl(value: string, base: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return "";
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(trimmed)) return `https://${trimmed}`;
  return `${base}${trimmed.replace(/^@/, "").replace(/^~/, "")}`;
}

const fontMap = {
  sans: "var(--font-sans)",
  serif: "var(--font-serif)",
  mono: "var(--font-mono)",
};

export function PortfolioView({
  student,
  theme,
  projects,
  likes,
  className,
  footerActions,
}: PortfolioViewProps) {
  const visible = theme.sections.filter((section) => section.visible);
  const privacy = { ...defaultPrivacy, ...student.privacy };
  const age = calculateAge(student.dateOfBirth);
  const socials: SocialLink[] = [
    ...(student.facebook
      ? [{ label: "Facebook", url: handleUrl(student.facebook, "https://facebook.com/") }]
      : []),
    ...(student.line
      ? [{ label: "LINE", url: handleUrl(student.line, "https://line.me/ti/p/~") }]
      : []),
    ...(student.telegram
      ? [{ label: "Telegram", url: handleUrl(student.telegram, "https://t.me/") }]
      : []),
    ...student.socials.map((social) => ({
      ...social,
      url: safeExternalUrl(social.url),
    })),
  ].filter((social) => social.url);
  const headingFont = fontMap[theme.font];
  const isBold = theme.template === "bold";
  const isMinimal = theme.template === "minimal";
  const isEditorial = theme.template === "editorial";

  const border = `${theme.text}20`;
  const muted = `${theme.text}b3`;
  const soft = `${theme.text}0d`;
  const accentInk = readableAccent(theme.accent, theme.background);

  const pageStyle: CSSProperties = {
    backgroundColor: theme.background,
    color: theme.text,
  };

  const headingClass = cn(
    "tracking-[-0.045em]",
    isEditorial ? "italic" : "",
    isBold ? "uppercase" : "",
  );

  const navItems = visible.filter((section) => section.type !== "hero");

  const sectionHeader = (index: number, label: string) => (
    <div className="mb-10 flex items-center gap-3 font-mono text-[0.625rem] uppercase tracking-[0.18em]" style={{ color: muted }}>
      <span style={{ color: accentInk }}>{String(index + 1).padStart(2, "0")}</span>
      <span className="h-px w-8" style={{ backgroundColor: border }} />
      {label}
    </div>
  );

  return (
    <div className={cn("min-h-screen", className)} style={pageStyle}>
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{ borderColor: border, backgroundColor: `${theme.background}e8` }}
      >
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span
              className="grid size-7 place-items-center rounded-full text-[0.625rem] font-bold"
              style={{ backgroundColor: accentInk, color: theme.background }}
            >
              {student.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
            </span>
            <span className="hidden text-sm font-bold tracking-[-0.02em] sm:block">
              {student.name}
            </span>
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.16em]" style={{ color: muted }}>
              / portfolio
            </span>
          </div>
          <nav className="hidden items-center gap-5 md:flex">
            {navItems.slice(0, 5).map((section) => (
              <a
                key={section.id}
                href={`#${section.type}`}
                className="text-[0.6875rem] font-semibold transition hover:opacity-60"
                style={{ color: muted }}
              >
                {section.label}
              </a>
            ))}
          </nav>
          <a
            href={privacy.email ? `mailto:${student.email}` : "#contact"}
            className="inline-flex h-8 items-center gap-1.5 px-3 text-[0.6875rem] font-bold transition hover:opacity-85"
            style={{ backgroundColor: accentInk, color: theme.background }}
          >
            Contact <ArrowUpRight size={12} />
          </a>
        </div>
      </header>

      <main>
        {visible.map((section, index) => {
          if (section.type === "hero") {
            return (
              <section key={section.id} className={cn("relative overflow-hidden", isBold ? "pt-16 sm:pt-20" : "pt-16 sm:pt-24")}>
                <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 pb-16 sm:px-8 sm:pb-20 lg:grid-cols-12 lg:items-end lg:gap-12">
                  <div className={cn("lg:col-span-7", isMinimal && "lg:col-span-8")}>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em]" style={{ color: muted }}>
                        {student.areasOfInterest.join(" · ") || "Student portfolio"}
                      </span>
                      <span className="h-px w-8" style={{ backgroundColor: border }} />
                      <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em]" style={{ color: accentInk }}>
                        {student.cohort}
                      </span>
                    </div>
                    <p className="mt-8 text-sm font-semibold" style={{ color: muted }}>
                      {student.name}
                    </p>
                    <h1
                      className={cn(
                        "mt-2 leading-[0.92]",
                        headingClass,
                        isBold
                          ? "text-[clamp(2.8rem,8vw,6.5rem)] font-extrabold"
                          : isMinimal
                            ? "text-[clamp(2.4rem,6.5vw,5.25rem)] font-bold"
                            : "text-[clamp(2.6rem,7vw,6rem)] font-normal",
                      )}
                      style={{ fontFamily: headingFont }}
                    >
                      {theme.heading}
                    </h1>
                    <p className="mt-6 max-w-lg text-[1.05rem] leading-relaxed" style={{ color: muted }}>
                      {student.tagline}
                    </p>
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <a
                        href="#contact"
                        className="inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold transition hover:opacity-85"
                        style={{ backgroundColor: accentInk, color: theme.background }}
                      >
                        Start a conversation
                      </a>
                      <a
                        href="#projects"
                        className="inline-flex h-11 items-center gap-2 border px-5 text-sm font-semibold transition hover:opacity-70"
                        style={{ borderColor: border, color: theme.text }}
                      >
                        View selected work <ArrowUpRight size={14} />
                      </a>
                      {likes && (
                        <LikeButton
                          itemType="portfolio"
                          itemId={student.id}
                          count={likes.portfolio}
                          liked={likes.likedPortfolio}
                          label="Appreciate"
                          className="h-11 px-4 text-sm"
                          style={{
                            backgroundColor: "transparent",
                            borderColor: border,
                            color: theme.text,
                          }}
                        />
                      )}
                    </div>
                    <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.6875rem]" style={{ color: muted }}>
                      {privacy.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={12} /> {student.location}
                        </span>
                      )}
                      {privacy.email && (
                        <span className="inline-flex items-center gap-1.5">
                          <Mail size={12} /> {student.email}
                        </span>
                      )}
                      {privacy.dateOfBirth && age !== null && (
                        <span className="inline-flex items-center gap-1.5">
                          <Cake size={12} /> {age} years old
                        </span>
                      )}
                      <span>{student.className}</span>
                    </div>
                  </div>

                  <div className={cn("relative lg:col-span-5", isMinimal && "lg:col-span-4")}>
                    <div
                      className={cn("relative overflow-hidden", isMinimal ? "rounded-full" : "")}
                      style={{ aspectRatio: isMinimal ? "1 / 1" : "4 / 5" }}
                    >
                      <Avatar
                        src={student.avatar}
                        name={student.name}
                        className="absolute inset-0 h-full w-full"
                        imgClassName="object-cover"
                        loading="eager"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `linear-gradient(to top, ${theme.text}55 0%, transparent 50%)`,
                        }}
                      />
                      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                        <span className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-white/80">
                          {student.name}
                        </span>
                        <span
                          className="grid size-7 place-items-center text-[0.6875rem] font-bold"
                          style={{ backgroundColor: accentInk, color: theme.background }}
                        >
                          ↗
                        </span>
                      </div>
                    </div>
                    {isBold && (
                      <div
                        className="absolute -bottom-4 -left-4 hidden h-24 w-24 sm:block"
                        style={{ backgroundColor: accentInk }}
                      >
                        <span className="absolute bottom-2 left-2 font-mono text-[0.5rem] uppercase tracking-[0.14em]" style={{ color: theme.background }}>
                          08 / 26
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                {isBold && <div className="h-2 w-full" style={{ backgroundColor: accentInk }} />}
              </section>
            );
          }

          if (section.type === "about") {
            return (
              <section key={section.id} id="about" className="border-t" style={{ borderColor: border }}>
                <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-12">
                  <div className="lg:col-span-3">{sectionHeader(index, "About")}</div>
                  <div className="lg:col-span-9">
                    <p
                      className={cn(
                        "max-w-3xl leading-[1.15]",
                        isMinimal ? "text-[clamp(1.6rem,3vw,2.5rem)] font-semibold" : "text-[clamp(1.7rem,3.2vw,2.75rem)]",
                        isEditorial && "italic",
                      )}
                      style={{ fontFamily: headingFont }}
                    >
                      {theme.intro}
                    </p>
                    <p className="mt-7 max-w-2xl text-[0.95rem] leading-relaxed" style={{ color: muted }}>
                      {student.bio}
                    </p>
                    <div className="mt-10 grid gap-4 border-t pt-7 sm:grid-cols-2" style={{ borderColor: border }}>
                      {student.education.map((item) => (
                        <div key={item.id}>
                          <p className="text-sm font-semibold">{item.school}</p>
                          <p className="mt-1 text-xs" style={{ color: muted }}>
                            {item.program}
                          </p>
                          <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.12em]" style={{ color: accentInk }}>
                            {item.period}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (section.type === "skills") {
            return (
              <section key={section.id} id="skills" className="border-t" style={{ borderColor: border }}>
                <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
                  {sectionHeader(index, "Skills & interests")}
                  <div className="grid gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                      <h2 className="text-[clamp(1.8rem,4vw,3rem)] font-bold tracking-[-0.04em]" style={{ fontFamily: headingFont }}>
                        What I work with.
                      </h2>
                      <ul className="mt-8 border-t" style={{ borderColor: border }}>
                        {student.skills.map((skill, skillIndex) => (
                          <li
                            key={skill}
                            className="flex items-center justify-between gap-4 border-b py-3.5"
                            style={{ borderColor: border }}
                          >
                            <span className="flex items-center gap-4">
                              <span className="font-mono text-[0.5625rem]" style={{ color: accentInk }}>
                                {String(skillIndex + 1).padStart(2, "0")}
                              </span>
                              <span className="text-base font-semibold">{skill}</span>
                            </span>
                            <span className="h-1.5 flex-1 max-w-28 overflow-hidden" style={{ backgroundColor: soft }}>
                              <span
                                className="block h-full"
                                style={{
                                  width: `${88 - skillIndex * 7}%`,
                                  backgroundColor: accentInk,
                                }}
                              />
                            </span>
                          </li>
                        ))}
                        {student.skills.length === 0 && (
                          <li className="border-b py-4 text-sm" style={{ borderColor: border, color: muted }}>
                            Skills will appear here as they are added.
                          </li>
                        )}
                      </ul>

                      <p className="mt-9 font-mono text-[0.5625rem] uppercase tracking-[0.16em]" style={{ color: muted }}>
                        Interests
                      </p>
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {(student.interests ?? []).map((interest) => (
                          <li
                            key={interest}
                            className="border px-3 py-1.5 text-xs"
                            style={{ borderColor: border, color: theme.text }}
                          >
                            {interest}
                          </li>
                        ))}
                        {(student.interests ?? []).length === 0 && (
                          <li className="text-xs" style={{ color: muted }}>
                            Interests coming soon.
                          </li>
                        )}
                      </ul>
                    </div>
                    <div className="lg:col-span-5">
                      <div className="space-y-7 p-6" style={{ backgroundColor: soft }}>
                        <div>
                          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em]" style={{ color: muted }}>
                            Areas of interest
                          </p>
                          <ul className="mt-3 flex flex-wrap gap-2">
                            {student.areasOfInterest.map((area) => (
                              <li
                                key={area}
                                className="border px-2.5 py-1 text-[0.6875rem]"
                                style={{ borderColor: border, color: theme.text }}
                              >
                                {area}
                              </li>
                            ))}
                            {student.areasOfInterest.length === 0 && (
                              <li className="text-xs" style={{ color: muted }}>
                                No areas listed yet.
                              </li>
                            )}
                          </ul>
                        </div>
                        <div className="border-t pt-6" style={{ borderColor: border }}>
                          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em]" style={{ color: muted }}>
                            Tools
                          </p>
                          <ul className="mt-3 flex flex-wrap gap-2">
                            {(student.tools ?? []).map((tool) => (
                              <li
                                key={tool}
                                className="border px-2.5 py-1 text-[0.6875rem]"
                                style={{ borderColor: border, color: theme.text }}
                              >
                                {tool}
                              </li>
                            ))}
                            {(student.tools ?? []).length === 0 && (
                              <li className="text-xs" style={{ color: muted }}>
                                No tools listed yet.
                              </li>
                            )}
                          </ul>
                        </div>
                        <div className="border-t pt-6" style={{ borderColor: border }}>
                          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em]" style={{ color: muted }}>
                            Programming languages
                          </p>
                          <ul className="mt-3 flex flex-wrap gap-2">
                            {(student.languages ?? []).map((language) => (
                              <li
                                key={language}
                                className="px-2.5 py-1 text-[0.6875rem] font-semibold"
                                style={{ backgroundColor: accentInk, color: theme.background }}
                              >
                                {language}
                              </li>
                            ))}
                            {(student.languages ?? []).length === 0 && (
                              <li className="text-xs" style={{ color: muted }}>
                                Languages coming soon.
                              </li>
                            )}
                          </ul>
                        </div>
                        <div className="border-t pt-6" style={{ borderColor: border }}>
                          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em]" style={{ color: muted }}>
                            Currently
                          </p>
                          <p className="mt-2 text-sm leading-relaxed" style={{ color: muted }}>
                            Open to student collaborations, internships, and small freelance
                            projects.
                          </p>
                          <a
                            href="#contact"
                            className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold"
                            style={{ color: accentInk }}
                          >
                            Get in touch <ArrowUpRight size={12} />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (section.type === "projects") {
            return (
              <section key={section.id} id="projects" className="border-t" style={{ borderColor: border }}>
                <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
                  {sectionHeader(index, "Selected projects")}
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <h2 className="text-[clamp(1.8rem,4vw,3rem)] font-bold tracking-[-0.04em]" style={{ fontFamily: headingFont }}>
                      Work I am proud of.
                    </h2>
                    <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em]" style={{ color: muted }}>
                      {projects.length} project{projects.length === 1 ? "" : "s"}
                    </span>
                  </div>
                  {projects.length === 0 ? (
                    <p className="mt-8 text-sm" style={{ color: muted }}>
                      Projects will appear here once they are added.
                    </p>
                  ) : (
                    <div className="mt-10 grid gap-8 sm:grid-cols-2">
                      {projects.map((project) => (
                        <article key={project.id} className="group">
                          <Link to={`/projects/${project.slug}`} className="block">
                            <div className="relative aspect-[4/3] overflow-hidden">
                              <ProjectCover project={project} />
                            </div>
                            <div className="flex items-start justify-between gap-4 border-b pb-3 pt-4" style={{ borderColor: border }}>
                              <div>
                                <h3 className="text-xl font-bold tracking-[-0.03em] transition group-hover:opacity-60">
                                  {project.title}
                                </h3>
                                <p className="mt-1 text-xs" style={{ color: muted }}>
                                  {project.category} · {project.year}
                                </p>
                              </div>
                              <ArrowUpRight size={16} style={{ color: accentInk }} />
                            </div>
                          </Link>
                          {likes && (
                            <div className="flex items-center justify-between gap-3 py-3">
                              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em]" style={{ color: muted }}>
                                Appreciate this project
                              </span>
                              <LikeButton
                                itemType="project"
                                itemId={project.id}
                                count={likes.projects[project.id] ?? 0}
                                liked={likes.likedProjects.includes(project.id)}
                                label="Like project"
                                className="h-7 px-2.5 text-[0.625rem]"
                                style={{
                                  backgroundColor: "transparent",
                                  borderColor: border,
                                  color: theme.text,
                                }}
                              />
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            );
          }

          if (section.type === "experience") {
            return (
              <section key={section.id} id="experience" className="border-t" style={{ borderColor: border }}>
                <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-12">
                  <div className="lg:col-span-3">{sectionHeader(index, "Experience")}</div>
                  <div className="lg:col-span-9">
                    <h2 className="text-[clamp(1.8rem,4vw,3rem)] font-bold tracking-[-0.04em]" style={{ fontFamily: headingFont }}>
                      Where I have worked.
                    </h2>
                    <div className="mt-8 space-y-0">
                      {student.experience.length === 0 && (
                        <p className="text-sm" style={{ color: muted }}>
                          Experience will appear here as it is added.
                        </p>
                      )}
                      {student.experience.map((item) => (
                        <div key={item.id} className="grid gap-2 border-t py-6 sm:grid-cols-[9rem_1fr]" style={{ borderColor: border }}>
                          <span className="font-mono text-[0.625rem] uppercase tracking-[0.12em]" style={{ color: muted }}>
                            {item.period}
                          </span>
                          <div>
                            <h3 className="text-lg font-bold tracking-[-0.02em]">{item.role}</h3>
                            <p className="mt-0.5 text-sm font-medium" style={{ color: accentInk }}>
                              {item.organization}
                            </p>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed" style={{ color: muted }}>
                              {item.description}
                            </p>
                            {(item.attachments ?? []).length > 0 && (
                              <ul className="mt-4 flex flex-wrap gap-2">
                                {(item.attachments ?? []).map((attachment) => {
                                  const data = isDataUrl(attachment.url);
                                  const href = data
                                    ? attachment.url
                                    : safeExternalUrl(attachment.url);
                                  if (!href) return null;
                                  return (
                                    <li key={attachment.id}>
                                      <a
                                        href={href}
                                        target={data ? undefined : "_blank"}
                                        download={data ? attachment.label : undefined}
                                        rel="noreferrer noopener"
                                        className="inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-[0.6875rem] font-semibold transition hover:opacity-60"
                                        style={{ borderColor: border, color: accentInk }}
                                      >
                                        <ExternalLink size={11} />
                                        {attachment.label}
                                        <span className="font-mono text-[0.5rem] uppercase tracking-[0.1em]" style={{ color: muted }}>
                                          {attachment.type}
                                        </span>
                                      </a>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (section.type === "achievements") {
            return (
              <section key={section.id} id="achievements" className="border-t" style={{ borderColor: border }}>
                <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
                  {sectionHeader(index, "Achievements")}
                  <div className="grid gap-px sm:grid-cols-2" style={{ backgroundColor: border }}>
                    {student.achievements.length === 0 && (
                      <p className="bg-transparent py-4 text-sm" style={{ color: muted }}>
                        Achievements will appear here as they are added.
                      </p>
                    )}
                    {student.achievements.map((item, achievementIndex) => {
                      const proofHref = item.proof
                        ? safeExternalUrl(item.proof.url)
                        : "";
                      return (
                      <div key={item.id} className="p-6 sm:p-8" style={{ backgroundColor: theme.background }}>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[0.5625rem] uppercase tracking-[0.16em]" style={{ color: accentInk }}>
                            {formatDate(item.date)}
                          </span>
                          <span className="font-mono text-[0.5625rem]" style={{ color: muted }}>
                            {String(achievementIndex + 1).padStart(2, "0")}
                          </span>
                        </div>
                        {item.image && (
                          <img
                            src={item.image}
                            alt={`${item.title} proof`}
                            loading="lazy"
                            className="mt-5 aspect-[16/10] w-full border object-cover"
                            style={{ borderColor: border }}
                          />
                        )}
                        <h3 className="mt-6 max-w-sm text-xl font-bold leading-snug tracking-[-0.03em]" style={{ fontFamily: headingFont }}>
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm" style={{ color: muted }}>
                          {item.organization}
                        </p>
                        {item.description && (
                          <p className="mt-3 max-w-md text-sm leading-relaxed" style={{ color: muted }}>
                            {item.description}
                          </p>
                        )}
                        {proofHref && item.proof && (
                          <a
                            href={proofHref}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="mt-4 inline-flex items-center gap-1.5 border-b pb-1 text-[0.6875rem] font-semibold transition hover:opacity-60"
                            style={{ borderColor: border, color: accentInk }}
                          >
                            <ExternalLink size={11} /> {item.proof.label || "View proof"}
                          </a>
                        )}
                      </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          }

          if (section.type === "contact") {
            return (
              <section key={section.id} id="contact" className="border-t" style={{ borderColor: border }}>
                <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
                  <div className="grid gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                      <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em]" style={{ color: muted }}>
                        {privacy.location ? `Contact / ${student.location}` : "Contact"}
                      </p>
                      <h2
                        className={cn(
                          "mt-6 leading-[0.95]",
                          isBold ? "text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold uppercase" : "text-[clamp(2.4rem,6vw,5rem)]",
                          isEditorial && "italic",
                        )}
                        style={{ fontFamily: headingFont }}
                      >
                        Let&apos;s make
                        <br />
                        something good.
                      </h2>
                      <div className="mt-8 space-y-2.5">
                        {privacy.email && (
                          <a
                            href={`mailto:${student.email}`}
                            className="flex w-fit items-center gap-3 border-b pb-2 text-lg font-semibold transition hover:opacity-60 sm:text-xl"
                            style={{ borderColor: accentInk, color: accentInk }}
                          >
                            {student.email} <ArrowUpRight size={18} />
                          </a>
                        )}
                        {privacy.phone && student.phone && (
                          <a
                            href={`tel:${student.phone.replace(/\s+/g, "")}`}
                            className="flex w-fit items-center gap-2 text-sm font-semibold transition hover:opacity-60"
                            style={{ color: theme.text }}
                          >
                            <Phone size={14} style={{ color: accentInk }} /> {student.phone}
                          </a>
                        )}
                        {privacy.dateOfBirth && age !== null && (
                          <p className="flex items-center gap-2 text-sm" style={{ color: muted }}>
                            <Cake size={14} style={{ color: accentInk }} /> {age} years old
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="lg:col-span-4">
                      <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em]" style={{ color: muted }}>
                        Find me
                      </p>
                      {privacy.socials ? (
                        <ul className="mt-4 space-y-2">
                          {socials.map((social) => (
                            <li key={social.label}>
                              <a
                                href={social.url}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="flex items-center justify-between border-b py-2.5 text-sm font-semibold transition hover:opacity-60"
                                style={{ borderColor: border }}
                              >
                                {social.label} <ArrowUpRight size={13} style={{ color: accentInk }} />
                              </a>
                            </li>
                          ))}
                          {socials.length === 0 && (
                            <li className="text-sm" style={{ color: muted }}>
                              Social links coming soon.
                            </li>
                          )}
                        </ul>
                      ) : (
                        <p className="mt-4 text-sm" style={{ color: muted }}>
                          Social links are kept private by this student.
                        </p>
                      )}
                      <div className="mt-8 p-4" style={{ backgroundColor: soft }}>
                        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em]" style={{ color: muted }}>
                          Currently open to
                        </p>
                        <p className="mt-2 text-sm leading-relaxed">
                          Internships, school collaborations, and conversations with people who
                          care about good work.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          return null;
        })}
      </main>

      <footer className="border-t" style={{ borderColor: border }}>
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-8 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-8" style={{ color: muted }}>
          <p>
            © 2026 {student.name}. Individual portfolio on SIJA Nine.
          </p>
          {footerActions && (
            <div className="flex flex-wrap items-center gap-2">{footerActions}</div>
          )}
          {privacy.email ? (
            <a
              href={`mailto:${student.email}`}
              className="inline-flex items-center gap-1.5 font-semibold transition hover:opacity-60"
              style={{ color: theme.text }}
            >
              Built with intent · SMK Negeri 9 Bekasi
            </a>
          ) : (
            <span className="font-semibold" style={{ color: theme.text }}>
              Built with intent · SMK Negeri 9 Bekasi
            </span>
          )}
        </div>
      </footer>
    </div>
  );
}
