import type { CSSProperties } from "react";
import type { ProjectVisualKind } from "../../types";
import { cn, readableAccent } from "../../utils/format";

interface ProjectVisualProps {
  kind: ProjectVisualKind;
  accent: string;
  title: string;
  className?: string;
}

const white = "rgba(255,255,255,";
const ink = "#161616";

function DashboardVisual({ accent, title }: { accent: string; title: string }) {
  const accentInk = readableAccent(accent, "#ffffff");
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(120% 110% at 18% 0%, ${accent}66 0%, transparent 58%), linear-gradient(160deg, #101728 0%, #080c16 100%)`,
        }}
      />
      <div
        className="absolute -right-10 -top-12 size-52 rounded-full blur-3xl"
        style={{ backgroundColor: accent, opacity: 0.25 }}
      />
      <div className="absolute inset-x-[6%] top-[13%] bottom-[-7%] overflow-hidden rounded-t-[5px] bg-[#f6f5f0] shadow-[0_30px_80px_rgba(0,0,0,0.5)] ring-1 ring-white/20">
        <div className="flex h-[8%] min-h-5 items-center gap-[3%] border-b border-black/10 bg-white px-[3%]">
          <div className="flex gap-1">
            <span className="size-[3px] rounded-full bg-[#e5e0d6]" />
            <span className="size-[3px] rounded-full bg-[#e5e0d6]" />
            <span className="size-[3px] rounded-full bg-[#e5e0d6]" />
          </div>
          <div className="flex h-[55%] flex-1 items-center rounded-full bg-[#f0eee8] px-2">
            <span className="font-mono text-[4px] uppercase tracking-wider text-black/80">
              nusa.school / overview
            </span>
          </div>
        </div>
        <div className="flex h-[92%]">
          <aside className="hidden w-[19%] flex-col gap-[7%] bg-[#101528] p-[8%] sm:flex">
            <div className="flex items-center gap-1">
              <span className="size-2 rounded-[1px]" style={{ backgroundColor: accent }} />
              <span className="text-[5px] font-bold tracking-[0.14em] text-white/90">NUSA</span>
            </div>
            <div className="mt-[18%] space-y-[9px]">
              {[80, 60, 65, 48, 55].map((width, index) => (
                <div
                  key={width}
                  className="flex items-center gap-1"
                  style={{ opacity: index === 0 ? 1 : 0.36 }}
                >
                  <span
                    className="size-[3px] rounded-full"
                    style={{ backgroundColor: index === 0 ? accent : white + "0.8)" }}
                  />
                  <span
                    className="block h-[2px] rounded-full"
                    style={{ width: `${width}%`, backgroundColor: white + "0.45)" }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-auto flex items-center gap-1 rounded-[2px] bg-white/5 p-1.5">
              <span className="size-2.5 rounded-full bg-white/20" />
              <span className="h-[2px] w-6 rounded bg-white/20" />
            </div>
          </aside>
          <div className="flex flex-1 flex-col p-[3.5%]">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[4px] uppercase tracking-[0.16em] text-black/80">
                  Monday, 04 May
                </p>
                <p className="mt-1 text-[clamp(7px,1.5cqw,14px)] font-extrabold tracking-[-0.03em] text-black/85">
                  Good morning, Bu Rina.
                </p>
              </div>
              <div className="flex -space-x-1">
                {[accent, "#d6cfc2", "#1d1d1b"].map((color) => (
                  <span
                    key={color}
                    className="size-3 rounded-full ring-1 ring-white"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
            <div className="mt-[4%] grid grid-cols-3 gap-[3%]">
              {[
                ["Attendance", "94.2%", "+2.4"],
                ["Classes", "24", "6 today"],
                ["Reports", "12", "3 due"],
              ].map(([label, value, meta], index) => (
                <div
                  key={label}
                  className="relative overflow-hidden rounded-[3px] border border-black/[0.06] bg-white p-[8%]"
                >
                  <p className="font-mono text-[3.5px] uppercase tracking-wider text-black/80">
                    {label}
                  </p>
                  <p className="mt-1 text-[clamp(6px,1.2cqw,11px)] font-extrabold text-black/85">
                    {value}
                  </p>
                  <p className="text-[3.5px] font-semibold" style={{ color: accentInk }}>
                    {meta}
                  </p>
                  {index === 0 && (
                    <span
                      className="absolute bottom-0 left-0 h-[2px] w-1/2"
                      style={{ backgroundColor: accent }}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-[3%] flex flex-1 gap-[3%]">
              <div className="flex w-[62%] flex-col rounded-[3px] border border-black/[0.06] bg-white p-[3%]">
                <div className="flex items-center justify-between">
                  <p className="text-[4px] font-bold text-black/70">Attendance trend</p>
                  <span className="rounded-full bg-black/[0.04] px-1 py-0.5 text-[3px] text-black/70">
                    This month
                  </span>
                </div>
                <div className="relative mt-2 flex-1">
                  <div className="absolute inset-0 flex flex-col justify-between">
                    {[0, 1, 2, 3].map((line) => (
                      <span key={line} className="h-px w-full bg-black/[0.05]" />
                    ))}
                  </div>
                  <svg
                    viewBox="0 0 200 60"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-full w-full"
                  >
                    <defs>
                      <linearGradient id={`fill-${accent.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
                        <stop offset="100%" stopColor={accent} stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,48 C20,44 28,28 45,32 C62,36 68,18 84,22 C100,26 108,40 124,34 C140,28 148,12 164,16 C180,20 188,8 200,6 L200,60 L0,60 Z"
                      fill={`url(#fill-${accent.replace("#", "")})`}
                    />
                    <path
                      d="M0,48 C20,44 28,28 45,32 C62,36 68,18 84,22 C100,26 108,40 124,34 C140,28 148,12 164,16 C180,20 188,8 200,6"
                      fill="none"
                      stroke={accent}
                      strokeWidth="1.8"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </div>
              </div>
              <div className="flex flex-1 flex-col rounded-[3px] border border-black/[0.06] bg-white p-[3%]">
                <p className="text-[4px] font-bold text-black/70">Today</p>
                <div className="mt-1.5 space-y-1.5">
                  {[
                    ["X SIJA 1", "07:12"],
                    ["X SIJA 2", "07:18"],
                  ].map(([name, time]) => (
                    <div key={name} className="flex items-center justify-between gap-1">
                      <span className="truncate text-[3.5px] text-black/75">{name}</span>
                      <span className="font-mono text-[3px] text-black/80">{time}</span>
                    </div>
                  ))}
                </div>
                <div
                  className="mt-auto flex items-center justify-between rounded-[2px] p-1.5"
                  style={{ backgroundColor: `${accent}12` }}
                >
                  <span className="text-[3.5px] font-bold" style={{ color: accentInk }}>
                    {title} weekly report
                  </span>
                  <span className="text-[5px] text-black/80">↗</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function MobileVisual({ accent, title }: { accent: string; title: string }) {
  const accentInk = readableAccent(accent, "#ffffff");
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(90% 90% at 80% 10%, ${accent}40 0%, transparent 55%), linear-gradient(150deg, #edf3ec 0%, #dbe5d9 100%)`,
        }}
      />
      <div className="absolute inset-0 opacity-40 grid-lines" />
      <div className="absolute left-[8%] top-[12%] w-[27%] -rotate-[7deg] overflow-hidden rounded-[12%] bg-[#0d1210] p-[2.5%] shadow-[0_24px_60px_rgba(13,40,25,0.35)]">
        <div className="relative aspect-[9/19] overflow-hidden rounded-[9%] bg-[#f8faf5]">
          <div className="flex items-center justify-between px-[7%] pt-[6%]">
            <span className="font-mono text-[3.5px] text-black/70">9:41</span>
            <span className="h-[3px] w-[18%] rounded-full bg-black/20" />
          </div>
          <div className="px-[7%] pt-[8%]">
            <p className="font-mono text-[3px] uppercase tracking-[0.15em] text-black/80">
              Selamat pagi
            </p>
            <p className="mt-[3%] text-[clamp(5px,1.1cqw,9px)] font-extrabold leading-[1.05] text-black/80">
              Panen minggu ini
            </p>
            <div
              className="mt-[8%] rounded-[4px] p-[7%] text-white"
              style={{ background: `linear-gradient(135deg, ${accent} 0%, #0d3b21 100%)` }}
            >
              <p className="text-[3px] opacity-70">Estimasi pendapatan</p>
              <p className="mt-0.5 text-[clamp(5px,1.2cqw,10px)] font-extrabold">Rp 4.280.000</p>
              <div className="mt-[8%] flex items-center justify-between text-[3px] opacity-80">
                <span>128 kg tersedia</span>
                <span>+12% ↗</span>
              </div>
            </div>
            <p className="mt-[8%] text-[4px] font-bold text-black/80">Pesanan terbaru</p>
            <div className="mt-[4%] space-y-[5%]">
              {["Toko Bu Sari", "Pasar Induk", "Warung Pak Edi"].map((name, index) => (
                <div
                  key={name}
                  className="flex items-center gap-[5%] rounded-[3px] border border-black/[0.06] bg-white p-[5%]"
                >
                  <span
                    className="grid size-[15%] shrink-0 place-items-center rounded-full text-[3px] font-bold text-white"
                    style={{ backgroundColor: index === 0 ? accent : "#7c8d7e" }}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[3.5px] font-semibold text-black/70">{name}</p>
                    <p className="text-[3px] text-black/80">{12 + index * 4} kg · hari ini</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex justify-around border-t border-black/[0.06] bg-white px-[10%] py-[4%]">
            {[0, 1, 2, 3].map((item) => (
              <span
                key={item}
                className="size-1 rounded-full"
                style={{ backgroundColor: item === 0 ? accent : "rgba(0,0,0,0.15)" }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-[8%] right-[7%] w-[29%] rotate-[5deg] overflow-hidden rounded-[12%] bg-[#0d1210] p-[2.5%] shadow-[0_28px_70px_rgba(13,40,25,0.4)]">
        <div className="relative aspect-[9/19] overflow-hidden rounded-[9%] bg-white">
          <div className="relative h-[42%] overflow-hidden">
            <div
              className="absolute inset-0"
              style={{ background: `linear-gradient(150deg, ${accent} 0%, #092e19 100%)` }}
            />
            <div className="absolute inset-0 opacity-30 grid-lines-dark" />
            <div className="absolute inset-x-[8%] top-[12%] flex items-center justify-between">
              <span className="text-[4px] font-bold text-white">TaniLink</span>
              <span className="size-[4px] rounded-full bg-white/60" />
            </div>
            <div className="absolute inset-x-[10%] bottom-[12%]">
              <p className="font-mono text-[2.8px] uppercase tracking-[0.2em] text-white/75">
                {title} · marketplace
              </p>
              <p className="mt-1 text-[clamp(4px,1cqw,8px)] font-extrabold leading-tight text-white">
                Dari ladang,
                <br />
                langsung ke dapur.
              </p>
            </div>
          </div>
          <div className="p-[7%]">
            <div className="flex items-center justify-between">
              <p className="text-[4px] font-bold text-black/70">Panen terdekat</p>
              <p className="text-[3px] text-black/80">Lihat semua</p>
            </div>
            <div className="mt-[6%] grid grid-cols-2 gap-[4%]">
              {[
                ["Cabai rawit", "Rp 42.000"],
                ["Tomat", "Rp 18.500"],
                ["Kangkung", "Rp 6.000"],
                ["Jagung", "Rp 12.000"],
              ].map(([name, price]) => (
                <div key={name} className="rounded-[3px] bg-[#f3f6ef] p-[6%]">
                  <div
                    className="mb-[10%] aspect-square w-full rounded-[2px]"
                    style={{ backgroundColor: `${accent}22` }}
                  />
                  <p className="truncate text-[3px] font-semibold text-black/75">{name}</p>
                  <p className="text-[3px] font-bold" style={{ color: accentInk }}>
                    {price}
                  </p>
                </div>
              ))}
            </div>
            <div
              className="mt-[8%] rounded-full py-[4%] text-center text-[3.5px] font-bold text-white"
              style={{ backgroundColor: accentInk }}
            >
              Pesan sekarang
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-[3%] left-[6%] hidden items-center gap-1.5 sm:flex">
        <span className="size-1.5 rounded-full bg-emerald-700" />
        <span className="font-mono text-[7px] uppercase tracking-[0.16em] text-emerald-950/45">
          Offline-first · field tested
        </span>
      </div>
    </>
  );
}

function BrandVisual({ accent, title }: { accent: string; title: string }) {
  const initial = title.charAt(0).toUpperCase();
  return (
    <>
      <div
        className="absolute inset-0"
        style={{ background: `linear-gradient(135deg, #f4efe5 0%, #ebe4d6 100%)` }}
      />
      <div className="absolute inset-0 opacity-50 grid-lines" />
      <div
        className="absolute right-[-10%] top-[-20%] size-[70%] rounded-full blur-[2px]"
        style={{ backgroundColor: accent, opacity: 0.12 }}
      />
      <div className="absolute inset-0 flex flex-col p-[7%]">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-1.5">
            <span className="size-2.5" style={{ backgroundColor: accent }} />
            <span className="text-[7px] font-extrabold tracking-[-0.02em] text-black/70">
              {title.toUpperCase()}
            </span>
          </div>
          <span className="font-mono text-[5px] uppercase tracking-[0.18em] text-black/80">
            Identity · 2026
          </span>
        </div>

        <div className="relative mt-auto flex items-end justify-between">
          <div className="pb-[2%]">
            <p className="font-mono text-[5px] uppercase tracking-[0.16em] text-black/80">
              A learning platform
            </p>
            <p className="mt-2 max-w-[65%] text-[clamp(8px,1.9cqw,18px)] font-bold leading-[0.98] tracking-[-0.045em] text-black/80">
              Make room for
              <br />
              better ideas.
            </p>
            <div className="mt-3 flex gap-1">
              {[accent, "#1d1d1b", "#d8d2c7", "#f5f3ee"].map((color) => (
                <span
                  key={color}
                  className="size-3 border border-black/10"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <div
            className="font-serif text-[clamp(5rem,16cqw,13rem)] italic leading-[0.7] tracking-[-0.08em]"
            style={{ color: accent }}
          >
            {initial}
          </div>
        </div>

        <div className="mt-[5%] flex items-center justify-between border-t border-black/10 pt-[3%]">
          <span className="font-mono text-[4.5px] uppercase tracking-[0.16em] text-black/70">
            Brand system / 32 pages
          </span>
          <span className="font-mono text-[4.5px] uppercase tracking-[0.16em] text-black/70">
            SIJA Nine
          </span>
        </div>
      </div>
    </>
  );
}

function NetworkVisual({ accent, title }: { accent: string; title: string }) {
  const nodes = [
    { x: 22, y: 30, r: 4 },
    { x: 48, y: 18, r: 3 },
    { x: 72, y: 34, r: 5 },
    { x: 34, y: 62, r: 3.5 },
    { x: 58, y: 54, r: 2.5 },
    { x: 80, y: 68, r: 3 },
    { x: 14, y: 72, r: 2 },
  ];
  const links = [
    [0, 1],
    [1, 2],
    [0, 3],
    [3, 4],
    [4, 2],
    [3, 5],
    [5, 6],
    [4, 5],
  ];
  return (
    <>
      <div className="absolute inset-0 bg-[#070d18]" />
      <div className="absolute inset-0 opacity-60 grid-lines-dark" />
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-70"
      >
        {links.map(([from, to]) => (
          <line
            key={`${from}-${to}`}
            x1={nodes[from].x}
            y1={nodes[from].y}
            x2={nodes[to].x}
            y2={nodes[to].y}
            stroke={accent}
            strokeWidth="0.22"
            strokeOpacity="0.45"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {nodes.map((node, index) => (
          <g key={index}>
            <circle
              cx={node.x}
              cy={node.y}
              r={node.r + 3}
              fill={accent}
              opacity={index === 2 ? 0.16 : 0.06}
            />
            <circle cx={node.x} cy={node.y} r={node.r * 0.42} fill={accent} />
          </g>
        ))}
      </svg>
      <div
        className="absolute -left-10 top-1/4 size-40 rounded-full blur-3xl"
        style={{ backgroundColor: accent, opacity: 0.16 }}
      />

      <div className="absolute inset-x-[6%] inset-y-[10%] flex items-center">
        <div className="w-full overflow-hidden rounded-[4px] border border-white/15 bg-[#0b1322]/90 shadow-[0_30px_80px_rgba(0,0,0,0.55)] backdrop-blur">
          <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full" style={{ backgroundColor: accent }} />
              <span className="font-mono text-[6px] uppercase tracking-[0.15em] text-white/70">
                {title} / network ops
              </span>
            </div>
            <span className="flex items-center gap-1 font-mono text-[5px] text-emerald-400">
              <span className="size-1 rounded-full bg-emerald-400 animate-pulse-soft" /> live
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 p-3">
            {[
              ["Uptime", "99.98%"],
              ["Devices", "42 / 43"],
              ["Throughput", "1.2 Gbps"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-[2px] border border-white/10 bg-white/[0.03] p-2">
                <p className="font-mono text-[4px] uppercase tracking-wider text-white/70">
                  {label}
                </p>
                <p className="mt-1 text-[8px] font-bold text-white/85">{value}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-[1.5fr_1fr] gap-2 px-3 pb-3">
            <div className="rounded-[2px] border border-white/10 bg-white/[0.03] p-2">
              <p className="font-mono text-[4px] uppercase tracking-wider text-white/70">
                Live traffic
              </p>
              <div className="mt-2 flex h-8 items-end gap-[3px]">
                {[35, 52, 44, 68, 58, 76, 64, 88, 72, 92, 80, 60, 74, 55, 67].map(
                  (height, index) => (
                    <span
                      key={index}
                      className="flex-1 rounded-t-[1px]"
                      style={{
                        height: `${height}%`,
                        backgroundColor: index > 11 ? accent : `${accent}70`,
                      }}
                    />
                  ),
                )}
              </div>
            </div>
            <div className="space-y-1 rounded-[2px] border border-white/10 bg-white/[0.03] p-2">
              {[
                ["LAB-01", "up"],
                ["LAB-02", "up"],
                ["LAB-03", "warn"],
                ["CORE-SW", "up"],
              ].map(([name, status]) => (
                <div key={name} className="flex items-center justify-between">
                  <span className="font-mono text-[4px] text-white/75">{name}</span>
                  <span
                    className={cn(
                      "font-mono text-[3.5px] uppercase",
                      status === "up" ? "text-emerald-400" : "text-amber-400",
                    )}
                  >
                    {status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-[4%] right-[5%] font-mono text-[6px] uppercase tracking-[0.18em] text-white/85">
        Infra / monitored
      </div>
    </>
  );
}

function DatabaseVisual({ accent, title }: { accent: string; title: string }) {
  return (
    <>
      <div className="absolute inset-0 bg-[#f2f1ec]" />
      <div className="absolute inset-0 opacity-70 grid-lines" />
      <div
        className="absolute -right-16 -top-16 size-56 rounded-full blur-3xl"
        style={{ backgroundColor: accent, opacity: 0.12 }}
      />
      <div className="absolute inset-0 flex flex-col p-[6%]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="grid size-4 place-items-center rounded-[2px] bg-[#14151a] text-[5px] font-bold text-white">
              {title.charAt(0)}
            </span>
            <span className="font-mono text-[5.5px] uppercase tracking-[0.15em] text-black/70">
              {title} / schema explorer
            </span>
          </div>
          <span className="font-mono text-[5px] text-black/80">PostgreSQL 16</span>
        </div>

        <div className="mt-[5%] flex flex-1 gap-[3%]">
          <div className="relative flex w-[62%] flex-col gap-[3%]">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            >
              <path
                d="M32 18 H58 V46 H32 V18 M58 46 H80 V72 M58 46 V72 H32"
                fill="none"
                stroke={accent}
                strokeWidth="0.5"
                strokeDasharray="1.5 1.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {[
              ["students", ["id", "name", "class_id", "cohort"]],
              ["projects", ["id", "student_id", "title", "status"]],
              ["classes", ["id", "name", "homeroom"]],
            ].map(([table, fields], index) => (
              <div
                key={table as string}
                className={cn(
                  "relative overflow-hidden rounded-[3px] border border-black/10 bg-white shadow-sm",
                  index === 0 ? "w-[62%]" : index === 1 ? "ml-auto w-[62%]" : "w-[55%]",
                )}
              >
                <div
                  className="flex items-center justify-between px-2 py-1.5"
                  style={{ backgroundColor: index === 0 ? accent : "#1a1b20" }}
                >
                  <span className="font-mono text-[4.5px] uppercase tracking-wider text-white">
                    {table as string}
                  </span>
                  <span className="font-mono text-[3.5px] text-white/75">7 rows</span>
                </div>
                <div className="divide-y divide-black/[0.05]">
                  {(fields as string[]).map((field) => (
                    <div key={field} className="flex items-center justify-between px-2 py-[3px]">
                      <span className="font-mono text-[4px] text-black/75">{field}</span>
                      <span className="font-mono text-[3px] text-black/20">varchar</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-1 flex-col gap-[3%]">
            <div className="rounded-[3px] border border-black/10 bg-[#14151a] p-2.5">
              <p className="font-mono text-[4px] text-white/85">-- annual archive query</p>
              <p className="mt-1.5 font-mono text-[4.5px] leading-relaxed">
                <span className="text-[#c792ea]">SELECT</span>{" "}
                <span className="text-white/80">class, count(*)</span>
                <br />
                <span className="text-[#c792ea]">FROM</span>{" "}
                <span className="text-white/80">students</span>
                <br />
                <span className="text-[#c792ea]">GROUP BY</span>{" "}
                <span className="text-white/80">class</span>
                <span className="text-white/85">;</span>
              </p>
              <div className="mt-2 flex items-center gap-1 border-t border-white/10 pt-1.5">
                <span className="size-1 rounded-full bg-emerald-400" />
                <span className="font-mono text-[3.5px] text-emerald-400/70">
                  64 records · 12ms
                </span>
              </div>
            </div>
            <div className="flex-1 rounded-[3px] border border-black/10 bg-white p-2.5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[4px] uppercase tracking-wider text-black/80">
                  Records by decade
                </p>
                <p className="font-mono text-[3px] text-black/80">1980 — 2026</p>
              </div>
              <div className="mt-2 flex h-[70%] items-end gap-[4px]">
                {[28, 36, 42, 58, 74, 68, 86, 94].map((height, index) => (
                  <div key={index} className="flex flex-1 flex-col items-center gap-1">
                    <span
                      className="w-full rounded-t-[1px]"
                      style={{
                        height: `${height}%`,
                        backgroundColor: index === 7 ? accent : `${accent}35`,
                      }}
                    />
                    <span className="font-mono text-[2.5px] text-black/80">
                      {["80", "90", "00", "10", "16", "20", "24", "26"][index]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function FilmVisual({ accent, title }: { accent: string; title: string }) {
  return (
    <>
      <div className="absolute inset-0 bg-[#0c0b0d]" />
      <div
        className="absolute inset-0 opacity-90"
        style={{
          background: `radial-gradient(100% 120% at 80% 0%, ${accent}55 0%, transparent 55%), radial-gradient(60% 80% at 10% 100%, #3b1d0e 0%, transparent 60%)`,
        }}
      />
      <div className="absolute inset-0 grain" />
      <div className="absolute inset-x-[7%] top-[9%] flex items-center justify-between border-b border-white/10 pb-2">
        <span className="font-mono text-[5px] uppercase tracking-[0.2em] text-white/75">
          {title} — a student film
        </span>
        <span className="font-mono text-[5px] text-white/70">00:08:42</span>
      </div>

      <div className="absolute inset-x-[7%] top-[21%] flex gap-[3%]">
        <div className="relative flex aspect-[4/5] w-[46%] items-end overflow-hidden rounded-[2px]">
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(160deg, #b45309 0%, #451a03 45%, #0c0b0d 100%)" }}
          />
          <div className="absolute inset-0 opacity-60 mix-blend-overlay grain" />
          <div className="absolute left-2 top-2 font-mono text-[4px] uppercase tracking-[0.15em] text-white/75">
            Scene 04 · 18:42
          </div>
          <div className="relative p-2.5">
            <div
              className="mb-1.5 size-4 rounded-full border border-white/40"
              style={{ backgroundColor: `${accent}cc` }}
            />
            <p className="text-[7px] font-bold leading-tight text-white/90">
              The city keeps
              <br />
              moving without us.
            </p>
          </div>
        </div>
        <div className="relative flex aspect-[4/5] w-[54%] -translate-y-3 items-center justify-center overflow-hidden rounded-[2px] ring-1 ring-white/15">
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(140deg, #23140b 0%, ${accent}99 55%, #120d0a 100%)` }}
          />
          <div className="absolute inset-0 opacity-40 grid-lines-dark" />
          <span className="relative grid size-7 place-items-center rounded-full bg-white/90 text-[8px] text-black shadow-lg">
            ▶
          </span>
          <p className="absolute bottom-2 left-2.5 font-mono text-[4px] uppercase tracking-[0.16em] text-white/85">
            Trailer · 1:24
          </p>
          <span className="absolute right-2 top-2 rounded-full bg-black/40 px-1.5 py-0.5 font-mono text-[3.5px] text-white/70">
            4K
          </span>
        </div>
      </div>

      <div className="absolute inset-x-[7%] bottom-[14%]">
        <div className="flex gap-1">
          {Array.from({ length: 24 }).map((_, index) => (
            <span
              key={index}
              className="h-2 flex-1 bg-white/15"
              style={{
                opacity: index % 4 === 0 ? 1 : 0.4,
                backgroundColor: index % 7 === 0 ? accent : undefined,
              }}
            />
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between">
          <p className="font-mono text-[4.5px] uppercase tracking-[0.18em] text-white/70">
            Directed by students · 2026
          </p>
          <p className="font-serif text-[10px] italic text-white/80">ruang gerak</p>
        </div>
      </div>
    </>
  );
}

export function ProjectVisual({ kind, accent, title, className }: ProjectVisualProps) {
  const style = { "--project-accent": accent, containerType: "inline-size" } as CSSProperties;

  return (
    <div
      className={cn("relative isolate h-full w-full overflow-hidden bg-navy", className)}
      style={style}
      role="img"
      aria-label={`${title} project visual`}
    >
      <div aria-hidden="true" className="absolute inset-0">
        {kind === "dashboard" && <DashboardVisual accent={accent} title={title} />}
        {kind === "mobile" && <MobileVisual accent={accent} title={title} />}
        {kind === "brand" && <BrandVisual accent={accent} title={title} />}
        {kind === "network" && <NetworkVisual accent={accent} title={title} />}
        {kind === "database" && <DatabaseVisual accent={accent} title={title} />}
        {kind === "film" && <FilmVisual accent={accent} title={title} />}
      </div>
    </div>
  );
}

export function TechDots({ tech }: { tech: string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1.5">
      {tech.map((item) => (
        <li key={item} className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-ink-faint">
          {item}
        </li>
      ))}
    </ul>
  );
}

export const visualAccentFallback = ink;
