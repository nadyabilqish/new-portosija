import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Compass,
  Database,
  Network,
  Palette,
  Users,
} from "lucide-react";
import { Link } from "react-router";
import { LinkButton } from "../../components/common/Button";
import { Reveal } from "../../components/common/Reveal";
import { SchoolLockup } from "../../components/common/Logo";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";

const stats = [
  { value: "80", label: "Students" },
  { value: "06", label: "Specialisations" },
  { value: "240+", label: "Projects" },
  { value: "2026", label: "Class of" },
];

const pillars = [
  {
    icon: Code2,
    label: "Software",
    title: "Web & mobile products",
    body: "Frontend, backend, and mobile development with an emphasis on real users, clean interfaces, and maintainable code.",
    tech: "React · TypeScript · Flutter · Kotlin",
  },
  {
    icon: Network,
    label: "Infrastructure",
    title: "Networks & systems",
    body: "Routing, switching, server administration, and security — the invisible work that keeps digital products running.",
    tech: "Cisco · MikroTik · Linux · MQTT",
  },
  {
    icon: Database,
    label: "Data",
    title: "Data & information",
    body: "Database design, data cleaning, archives, and visualization. Turning records into something people can actually use.",
    tech: "PostgreSQL · MySQL · Python · Power BI",
  },
  {
    icon: Palette,
    label: "Design",
    title: "Interfaces & stories",
    body: "Product design, brand systems, motion, film, and photography. Giving technical work a clear human voice.",
    tech: "Figma · After Effects · Blender · Premiere",
  },
];

const audiences = [
  {
    icon: Compass,
    title: "For recruiters & companies",
    body: "See real work and direct contact details. Every project explains the student's individual contribution, so you know what they actually did.",
  },
  {
    icon: Palette,
    title: "For students",
    body: "A home for your work and a place to shape your own identity. Publish independently, customise your portfolio, and keep ownership of your story.",
  },
  {
    icon: Users,
    title: "For the school",
    body: "A living record of what the SIJA programme makes possible — not a list of grades, but evidence of craft, collaboration, and curiosity.",
  },
];

const principles = [
  {
    number: "01",
    title: "Individuality",
    body: "Every student has their own visual identity and their own way of presenting their work.",
  },
  {
    number: "02",
    title: "Discoverability",
    body: "Recruiters and visitors can find students by project, skill, interest, or specialisation.",
  },
  {
    number: "03",
    title: "Professionalism",
    body: "The platform represents the technical and creative standard of the SIJA programme.",
  },
  {
    number: "04",
    title: "Creative freedom",
    body: "Students customise their own portfolio without changing the platform's shared identity.",
  },
];

export function AboutPage() {
  useDocumentTitle("About");

  return (
    <>
      <section className="container-wide pb-16 pt-12 sm:pt-16">
        <p className="label flex items-center gap-3 text-ink-faint">
          <span className="text-electric-dark">About</span>
          <span className="h-px w-8 bg-ink/20" />
          The platform &amp; the generation
        </p>
        <div className="mt-7 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h1 className="display-lg text-ink">
              This is not a class list.
              <br />
              It is a portrait of a
              <br />
              <span className="serif-accent text-electric">generation.</span>
            </h1>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <SchoolLockup />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-soft">
              SIJA Nine is the official student portfolio platform of the 8th generation of
              Sistem Informasi Jaringan &amp; Aplikasi at SMK Negeri 9 Bekasi.
            </p>
          </div>
        </div>

        <div className="mt-14 grid gap-px border-y border-line bg-line sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-canvas py-6 sm:px-6">
              <p className="text-[clamp(2.4rem,5vw,4rem)] font-extrabold leading-none tracking-[-0.06em] text-ink">
                {stat.value}
              </p>
              <p className="mt-3 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-ink-faint">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-right font-mono text-[0.5rem] uppercase tracking-[0.14em] text-ink-faint">
          Approx. generation figures · 16 profiles available in this prototype
        </p>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="container-wide py-20 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <p className="label text-ink-faint">Why this exists</p>
              <h2 className="mt-5 display-md text-ink">
                A shared front door
                <br />
                for <span className="serif-accent text-electric">individual</span> work.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-soft">
                One generation. Many disciplines. Before this platform, that work lived in
                scattered drives, private chats, and one-off links. SIJA Nine gives it a
                consistent, discoverable home — without flattening everyone into the same
                template.
              </p>
            </Reveal>
            <div className="grid gap-px bg-line sm:grid-cols-3 lg:col-span-7">
              {audiences.map((audience, index) => {
                const Icon = audience.icon;
                return (
                  <Reveal key={audience.title} delay={index * 70}>
                    <div className="h-full bg-paper p-5 sm:p-6">
                      <Icon size={20} className="text-electric" />
                      <h3 className="mt-8 text-base font-bold leading-snug tracking-[-0.02em] text-ink">
                        {audience.title}
                      </h3>
                      <p className="mt-3 text-[0.8125rem] leading-relaxed text-ink-soft">
                        {audience.body}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="programme" className="container-wide py-20 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <Reveal className="lg:col-span-5">
            <p className="label text-ink-faint">The programme</p>
            <h2 className="mt-5 display-md text-ink">
              Four disciplines.
              <br />
              One <span className="serif-accent text-electric">connected</span> practice.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-soft">
              SIJA teaches students to understand the whole stack — from the interface a person
              touches to the network and database behind it. The best projects happen when
              those disciplines talk to each other.
            </p>
            <div className="mt-8 aspect-[4/3] overflow-hidden bg-mist">
              <img
                src="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80"
                alt="Network and server infrastructure"
                loading="lazy"
                className="h-full w-full object-cover grayscale transition duration-700 hover:grayscale-0"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </div>
          </Reveal>

          <div className="grid gap-px bg-line sm:grid-cols-2 lg:col-span-7">
            {pillars.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <Reveal key={pillar.title} delay={index * 60}>
                  <div className="h-full bg-canvas p-6 sm:p-7">
                    <div className="flex items-center justify-between">
                      <Icon size={19} className="text-electric" />
                      <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
                        {pillar.label}
                      </span>
                    </div>
                    <h3 className="mt-8 text-lg font-bold leading-snug tracking-[-0.02em] text-ink">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-[0.8125rem] leading-relaxed text-ink-soft">
                      {pillar.body}
                    </p>
                    <p className="mt-5 border-t border-line pt-3 font-mono text-[0.5rem] uppercase tracking-[0.1em] text-ink-faint">
                      {pillar.tech}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section id="generation" className="grain relative overflow-hidden bg-navy text-canvas">
        <div className="absolute inset-0 grid-lines-dark opacity-60" />
        <div
          className="pointer-events-none absolute -left-20 bottom-0 size-[26rem] rounded-full opacity-20 blur-[100px]"
          style={{ backgroundColor: "#526BFF" }}
        />
        <div className="container-wide relative z-10 py-20 lg:py-28">
          <div className="grid gap-14 lg:grid-cols-12">
            <Reveal className="lg:col-span-6">
              <p className="label text-canvas/40">The generation</p>
              <h2 className="mt-5 display-lg text-canvas">
                The eighth
                <br />
                generation
                <br />
                <span className="serif-accent text-electric">in motion.</span>
              </h2>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-canvas/55">
                We are the 8th cohort of SIJA — around eighty students across three classes.
                We entered as beginners and leave with shipped work, tested ideas, and a
                network of collaborators.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <LinkButton to="/students" variant="light" iconRight={<ArrowRight size={14} />}>
                  Meet the students
                </LinkButton>
                <LinkButton
                  to="/projects"
                  className="border border-white/25 bg-transparent text-canvas hover:bg-canvas hover:text-ink"
                >
                  See the work
                </LinkButton>
              </div>
            </Reveal>

            <Reveal delay={80} className="lg:col-span-6">
              <div className="border-t border-white/15">
                {[
                 ["01", "Learn the basics", "Our first steps in coding, networking, and design."],
                 ["02", "Try things out", "Small experiments help us figure out what we like building."],
                 ["03", "Build together", "We turn classroom ideas into projects with our classmates."],
                 ["04", "Share our progress", "This portfolio is where we show what we’re making and learning."],
                ].map(([year, title, body]) => (
                  <div
                    key={year}
                    className="grid grid-cols-[4rem_1fr] gap-4 border-b border-white/15 py-5"
                  >
                    <span className="font-mono text-[0.625rem] text-electric">{year}</span>
                    <div>
                      <p className="text-sm font-semibold text-canvas">{title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-canvas/45">{body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="container-wide py-20 lg:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="label text-ink-faint">Product principles</p>
            <h2 className="mt-5 display-md text-ink">
              Built around the
              <br />
              <span className="serif-accent text-electric">student.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
            The platform is intentionally not an LMS, a school management system, or a social
            network. It does one job: helping people discover the work and talents of this
            generation.
          </p>
        </div>

        <div className="mt-12 grid gap-px border-t border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {principles.map((principle, index) => (
            <Reveal key={principle.number} delay={index * 50}>
              <div className="h-full bg-canvas px-5 py-6">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <span className="font-mono text-[0.625rem] text-electric">
                    {principle.number}
                  </span>
                  <span className="font-mono text-[0.5rem] uppercase tracking-[0.14em] text-ink-faint">
                    Principle
                  </span>
                </div>
                <h3 className="mt-6 text-base font-bold tracking-[-0.02em] text-ink">
                  {principle.title}
                </h3>
                <p className="mt-2 text-[0.8125rem] leading-relaxed text-ink-soft">
                  {principle.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
       <section className="border-t border-line" aria-labelledby="web-team-heading">
  <div className="container-wide py-16 sm:py-20">
    <p className="label text-electric">The web team</p>
    <h2 id="web-team-heading" className="mt-4 display-md text-ink">
      The people behind SIJA Nine.
    </h2>

    <ul className="mt-8 max-w-3xl divide-y divide-line border-y border-line">
      {[
        { name: "Nama Anggota 1", className: "X SIJA 1", username: "username-anggota-1" },
        { name: "Nama Anggota 2", className: "X SIJA 1", username: "username-anggota-2" },
      ].map((member) => (
        <li key={member.username} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
          <div>
            <p className="font-semibold text-ink">{member.name}</p>
            <p className="mt-1 text-xs text-ink-faint">{member.className}</p>
          </div>
          <Link
            to={`/u/${member.username}`}
            aria-label={`View ${member.name}'s portfolio`}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-electric hover:underline"
          >
            View portfolio <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  </div>
</section>
      <section className="border-t border-line bg-paper">
        <div className="container-wide grid gap-10 py-16 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="label text-ink-faint">Built by the generation</p>
            <h2 className="mt-4 text-[clamp(1.8rem,3.5vw,2.75rem)] font-bold leading-tight tracking-[-0.04em] text-ink">
              A collaborative product, maintained by students.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft">
              The visual identity and frontend architecture are maintained by the SIJA Nine web
              team. Authentication, data, and platform operations are developed by the separate
              backend team. The interface is designed to plug into that API without changing the
              public experience.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <LinkButton to="/register" variant="outline" iconRight={<ArrowUpRight size={14} />}>
              Redeem an invitation
            </LinkButton>
            <Link
              to="/students"
              className="inline-flex h-11 items-center gap-2 px-1 text-sm font-semibold text-ink transition hover:text-electric"
            >
              Explore the directory <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
