import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import type { Student } from "../../types";
import { cn } from "../../utils/format";
import { Avatar } from "../common/Avatar";

interface StudentCardProps {
  student: Student;
  index?: number;
  className?: string;
}

export function StudentCard({ student, index, className }: StudentCardProps) {
  return (
    <article className={cn("group", className)}>
      <Link to={`/u/${student.username}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-mist">
          <Avatar
            src={student.avatar}
            name={student.name}
            className="absolute inset-0 h-full w-full"
            imgClassName="transition-transform duration-[1.1s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/55 via-navy/0 to-navy/0" />
          {index !== undefined && (
            <span className="absolute left-3 top-3 bg-canvas/90 px-2 py-1 font-mono text-[0.5625rem] tracking-[0.12em] text-ink backdrop-blur">
              {String(index + 1).padStart(2, "0")}
            </span>
          )}
          <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-paper/95 text-ink transition-all duration-500 group-hover:bg-electric group-hover:text-white">
            <ArrowUpRight size={14} />
          </span>
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-white/80">
              {student.areasOfInterest[0] ?? "Student"}
            </span>
            {student.verified && (
              <span className="flex items-center gap-1 font-mono text-[0.5rem] uppercase tracking-[0.1em] text-white/70">
                <span className="size-1.5 rounded-full bg-emerald-400" /> verified
              </span>
            )}
          </div>
        </div>
        <div className="pt-4">
          <h3 className="text-lg font-bold leading-tight tracking-[-0.03em] text-ink transition-colors duration-300 group-hover:text-electric">
            {student.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-[0.8125rem] leading-relaxed text-ink-soft">
            {student.tagline}
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-3">
            {student.skills.slice(0, 3).map((skill) => (
              <li
                key={skill}
                className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-ink-faint"
              >
                {skill}
              </li>
            ))}
          </ul>
        </div>
      </Link>
    </article>
  );
}

export function StudentRow({ student, index }: { student: Student; index: number }) {
  return (
    <Link
      to={`/u/${student.username}`}
      className="group grid grid-cols-[2rem_4.5rem_1fr_auto] items-center gap-4 border-t border-line py-4 transition-colors duration-300 hover:bg-paper sm:grid-cols-[2.5rem_5.5rem_1fr_auto] sm:gap-5"
    >
      <span className="font-mono text-[0.625rem] text-ink-faint">
        {String(index + 1).padStart(2, "0")}
      </span>
      <Avatar
        src={student.avatar}
        name={student.name}
        className="aspect-[4/5] w-full"
        imgClassName="transition-transform duration-700 group-hover:scale-105"
      />
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="text-base font-bold tracking-[-0.02em] text-ink group-hover:text-electric sm:text-lg">
            {student.name}
          </h3>
          <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-ink-faint">
            {student.areasOfInterest.join(" · ")}
          </span>
        </div>
        <p className="mt-1 line-clamp-1 text-[0.8125rem] text-ink-soft">{student.tagline}</p>
        <p className="mt-1.5 hidden font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-ink-faint md:block">
          {student.skills.slice(0, 4).join(" · ")}
        </p>
      </div>
      <span className="grid size-9 place-items-center rounded-full border border-line text-ink-soft transition-all duration-300 group-hover:border-electric group-hover:bg-electric group-hover:text-white">
        <ArrowUpRight size={15} />
      </span>
    </Link>
  );
}
