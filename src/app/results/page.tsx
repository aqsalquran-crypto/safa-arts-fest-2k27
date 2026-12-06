
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "../../utils/supabase-server";

type ResultEntry = {
  id: string;
  position: number | null;
  points: number;
  participant: {
    full_name: string;
    team_id: string | null;
  } | null;
  group: {
    group_name: string;
    team_id: string | null;
  } | null;
};

type ResultSet = {
  id: string;
  competition: {
    name: string;
    competition_category: string | null;
    competition_section: string | null;
  } | null;
  result_entries: ResultEntry[];
};

type ResultsSearchParams = {
  q?: string;
  category?: string;
  section?: string;
};

const positionStyles: Record<
  number,
  {
    label: string;
    color: string;
    background: string;
    border: string;
    symbol: string;
  }
> = {
  1: {
    label: "1ST PLACE",
    color: "#D6A52D",
    background: "rgba(214,165,45,0.12)",
    border: "rgba(214,165,45,0.35)",
    symbol: "01",
  },
  2: {
    label: "2ND PLACE",
    color: "#A7B0BC",
    background: "rgba(167,176,188,0.12)",
    border: "rgba(167,176,188,0.35)",
    symbol: "02",
  },
  3: {
    label: "3RD PLACE",
    color: "#B9784C",
    background: "rgba(185,120,76,0.12)",
    border: "rgba(185,120,76,0.35)",
    symbol: "03",
  },
};

function formatPoints(points: number) {
  return Number(points).toLocaleString("en-IN");
}

function PositionBadge({ position }: { position: number }) {
  const style = positionStyles[position];

  return (
    <div
      className="flex min-w-[82px] flex-col items-center justify-center rounded-xl border px-3 py-2"
      style={{
        color: style.color,
        backgroundColor: style.background,
        borderColor: style.border,
      }}
    >
      <span className="text-xl font-black leading-none tabular-nums">
        {style.symbol}
      </span>
      <span className="mt-1 text-[8px] font-black tracking-[0.12em]">
        {style.label}
      </span>
    </div>
  );
}

function TeamBadge({ name }: { name: string }) {
  const isFasaha = name === "FASAHA";
  const isBalagha = name === "BALAGHA";

  const color = isFasaha
    ? "#168343"
    : isBalagha
      ? "#2463C7"
      : "var(--color-muted)";

  const background = isFasaha
    ? "rgba(22,131,67,0.10)"
    : isBalagha
      ? "rgba(36,99,199,0.10)"
      : "var(--color-hover)";

  return (
    <span
      className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-black tracking-wider"
      style={{
        color,
        borderColor: isFasaha
          ? "rgba(22,131,67,0.3)"
          : isBalagha
            ? "rgba(36,99,199,0.3)"
            : "var(--color-border)",
        backgroundColor: background,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
      {name}
    </span>
  );
}

function SectionLabel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <span className="text-[9px] font-black tracking-[0.22em] text-[var(--color-muted)]">
      {children}
    </span>
  );
}

function ResultCard({
  competition,
  index,
}: {
  competition: {
    id: string;
    name: string;
    entries: {
      id: string;
      position: number;
      name: string;
      team_name: string;
      points: number;
    }[];
  };
  index: number;
}) {
  return (
    <section
      className="result-card overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      {/* COMPETITION HEADER */}
      <div className="relative overflow-hidden border-b border-[var(--color-border)] px-5 py-6 sm:px-8 sm:py-7">
        <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full bg-[var(--color-primary)]/10 blur-[70px]" />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-hover)] text-xs font-black text-[var(--color-primary)]">
              {String(index + 1).padStart(2, "0")}
            </div>

            <div>
              <SectionLabel>COMPETITION RESULTS</SectionLabel>

              <h2 className="mt-2 text-xl font-black tracking-tight sm:text-2xl">
                {competition.name}
              </h2>

              <p className="mt-2 text-xs text-[var(--color-muted)]">
                Officially published results
              </p>
            </div>
          </div>

          <div className="rounded-full border border-[var(--color-border)] bg-[var(--color-hover)] px-3 py-2">
            <span className="text-[9px] font-black tracking-wider text-[var(--color-muted)]">
              {competition.entries.length} WINNERS
            </span>
          </div>
        </div>
      </div>

      {/* RESULT COLUMN LABELS */}
      <div className="hidden grid-cols-[110px_1fr_150px_100px] gap-4 border-b border-[var(--color-border)] bg-[var(--color-hover)]/50 px-8 py-3 md:grid">
        <SectionLabel>POSITION</SectionLabel>
        <SectionLabel>PARTICIPANT / GROUP</SectionLabel>
        <SectionLabel>TEAM</SectionLabel>
        <div className="text-right">
          <SectionLabel>POINTS</SectionLabel>
        </div>
      </div>

      {/* WINNERS */}
      <div className="divide-y divide-[var(--color-border)]">
        {competition.entries.map((entry) => (
          <div
            key={entry.id}
            className="result-row grid gap-4 px-5 py-5 transition-colors hover:bg-[var(--color-hover)]/70 sm:px-8 md:grid-cols-[110px_1fr_150px_100px] md:items-center"
          >
            <div>
              <PositionBadge position={entry.position} />
            </div>

            <div className="min-w-0">
              <SectionLabel>NAME</SectionLabel>

              <h3 className="mt-2 break-words text-base font-bold text-[var(--color-foreground)] sm:text-lg">
                {entry.name}
              </h3>
            </div>

            <div>
              <div className="mb-2 md:hidden">
                <SectionLabel>TEAM</SectionLabel>
              </div>

              <TeamBadge name={entry.team_name} />
            </div>

            <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-4 md:block md:border-0 md:pt-0 md:text-right">
              <div className="md:hidden">
                <SectionLabel>POINTS EARNED</SectionLabel>
              </div>

              <div>
                <span className="text-2xl font-black tabular-nums text-[var(--color-foreground)]">
                  {formatPoints(entry.points)}
                </span>
                <span className="ml-1 text-[9px] font-bold tracking-wider text-[var(--color-muted)]">
                  PTS
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CARD FOOTER */}
      <div className="flex items-center justify-between border-t border-[var(--color-border)] bg-[var(--color-hover)]/40 px-5 py-3 sm:px-8">
        <span className="text-[9px] font-bold tracking-widest text-[var(--color-muted)]">
          WAQOOLU 2K27
        </span>

        <span className="flex items-center gap-2 text-[9px] font-black tracking-widest text-[var(--color-primary)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
          PUBLISHED
        </span>
      </div>
    </section>
  );
}

async function ResultsData({
  searchParams,
}: {
  searchParams: Promise<ResultsSearchParams>;
}) {
  await connection();

  const filters = await searchParams;
  const searchTerm = (filters.q ?? "").trim().toLowerCase();
  const selectedCategory = (filters.category ?? "").toUpperCase();
  const selectedSection = (filters.section ?? "").toUpperCase();

  const supabase = await createClient();

  const [
    { data, error },
    { data: teamRows, error: teamError },
  ] = await Promise.all([
    supabase
      .from("result_sets")
      .select(`
        id,
        competition:competitions (
          name,
          competition_category,
          competition_section
        ),
        result_entries (
          id,
          position,
          points,
          participant:participants (
            full_name,
            team_id
          ),
          group:competition_groups (
            group_name,
            team_id
          )
        )
      `)
      .eq("status", "PUBLISHED")
      .order("published_at", { ascending: false }),

    supabase
      .from("teams")
      .select("id, name"),
  ]);

  const resultSets = (data ?? []) as unknown as ResultSet[];

  const teamById = new Map(
    (teamRows ?? []).map((team) => [
      team.id,
      team.name,
    ])
  );

  const allCompetitions = resultSets
    .map((item) => ({
      id: item.id,
      name: item.competition?.name ?? "Competition",
      category: item.competition?.competition_category ?? "",
      section: item.competition?.competition_section ?? "",

      entries: (item.result_entries ?? [])
        .filter(
          (entry) =>
            entry.position !== null &&
            [1, 2, 3].includes(entry.position)
        )
        .sort(
          (a, b) => (a.position ?? 0) - (b.position ?? 0)
        )
        .map((entry) => {
          const teamId =
            entry.participant?.team_id ??
            entry.group?.team_id ??
            null;

          return {
            id: entry.id,
            position: entry.position!,

            name:
              entry.participant?.full_name ??
              entry.group?.group_name ??
              "Unknown",

            team_name: teamId
              ? teamById.get(teamId) ?? "-"
              : "-",

            points: Number(entry.points),
          };
        }),
    }))
    .filter((item) => item.entries.length > 0);

  const competitions = allCompetitions.filter((competition) => {
    const matchesSearch =
      !searchTerm || competition.name.toLowerCase().includes(searchTerm);
    const matchesCategory =
      !selectedCategory || competition.category.toUpperCase() === selectedCategory;
    const matchesSection =
      !selectedSection || competition.section.toUpperCase() === selectedSection;

    return matchesSearch && matchesCategory && matchesSection;
  });

  const hasActiveFilters = Boolean(
    searchTerm || selectedCategory || selectedSection
  );

  const totalWinners = competitions.reduce(
    (sum, competition) => sum + competition.entries.length,
    0
  );

  const totalPoints = competitions.reduce(
    (sum, competition) =>
      sum +
      competition.entries.reduce(
        (entrySum, entry) => entrySum + entry.points,
        0
      ),
    0
  );

  return (
    <main className="min-h-screen overflow-hidden bg-[var(--color-background)] text-[var(--color-foreground)]">
      <style>{`
        @keyframes resultReveal {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes resultGlow {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.65; }
        }

        .result-card {
          animation: resultReveal 650ms ease-out both;
        }

        .result-row {
          transition: background-color 200ms ease;
        }

        .result-glow {
          animation: resultGlow 6s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .result-card,
          .result-glow {
            animation: none !important;
          }

          .result-row {
            transition: none !important;
          }
        }
      `}</style>

      {/* HERO */}
      <section className="relative isolate overflow-hidden border-b border-[var(--color-border)]">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="result-glow absolute -left-40 -top-32 h-96 w-96 rounded-full bg-[#D6A52D]/10 blur-[120px]" />
          <div className="result-glow absolute -right-40 top-0 h-96 w-96 rounded-full bg-[var(--color-primary)]/15 blur-[120px]" />

          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                "linear-gradient(var(--color-muted) 1px, transparent 1px), linear-gradient(90deg, var(--color-muted) 1px, transparent 1px)",
              backgroundSize: "42px 42px",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-6xl px-5 pb-14 pt-16 sm:px-10 sm:pb-20 sm:pt-24">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-[var(--color-primary)]" />
              <span className="text-[10px] font-black tracking-[0.25em] text-[var(--color-muted)]">
                WAQOOLU 2K27
              </span>
            </span>

            <span className="text-[10px] font-bold tracking-[0.2em] text-[var(--color-muted)]">
              / OFFICIAL RESULTS
            </span>
          </div>

          <div className="mt-10 grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p className="text-xs font-black tracking-[0.35em] text-[var(--color-primary)]">
                THE MOMENTS OF EXCELLENCE
              </p>

              <h1 className="mt-5 text-5xl font-black leading-[0.98] tracking-tight sm:text-7xl">
                THE
                <br />
                <span className="bg-gradient-to-r from-[#D6A52D] via-[#E6C77A] to-[var(--color-primary)] bg-clip-text text-transparent">
                  RESULTS.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-sm leading-7 text-[var(--color-muted)] sm:text-base">
                Celebrating the dedication, talent and achievements
                of participants across SAFA Arts Fest 2K27.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:min-w-48">
              <p className="text-[9px] font-black tracking-[0.22em] text-[var(--color-muted)]">
                PUBLICATION STATUS
              </p>

              <div className="mt-3 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#168343]" />
                <span className="text-sm font-black">
                  OFFICIAL RELEASES
                </span>
              </div>

              <p className="mt-2 text-xs text-[var(--color-muted)]">
                Verified published results only
              </p>
            </div>
          </div>

          {/* RESULT STATISTICS */}
          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              {
                label: "COMPETITIONS",
                value: competitions.length,
              },
              {
                label: "WINNING ENTRIES",
                value: totalWinners,
              },
              {
                label: "TOTAL POINTS AWARDED",
                value: formatPoints(totalPoints),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/80 p-4 sm:p-5"
              >
                <p className="text-[9px] font-bold tracking-[0.16em] text-[var(--color-muted)] sm:text-[10px]">
                  {item.label}
                </p>

                <p className="mt-2 text-2xl font-black tabular-nums sm:text-3xl">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RESULTS */}
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-10 sm:py-20">
        <div className="mb-7 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <form action="/results" method="GET" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_auto_auto] lg:items-end">
            <label className="block">
              <span className="mb-2 block text-[9px] font-black tracking-[0.16em] text-[var(--color-muted)]">
                SEARCH COMPETITION
              </span>
              <input
                type="search"
                name="q"
                defaultValue={filters.q ?? ""}
                placeholder="Enter competition name"
                className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-foreground)] outline-none transition focus:border-[var(--color-primary)]"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-[9px] font-black tracking-[0.16em] text-[var(--color-muted)]">
                CATEGORY
              </span>
              <select
                name="category"
                defaultValue={selectedCategory}
                className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-primary)]"
              >
                <option value="">All Categories</option>
                <option value="BIDAYA">BIDAYA</option>
                <option value="THANAVIYYA">THANAVIYYA</option>
                <option value="ALIYA">ALIYA</option>
                <option value="KULLIYYA">KULLIYYA</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-[9px] font-black tracking-[0.16em] text-[var(--color-muted)]">
                SECTION
              </span>
              <select
                name="section"
                defaultValue={selectedSection}
                className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-primary)]"
              >
                <option value="">All Sections</option>
                <option value="STAGE">STAGE</option>
                <option value="OFF_STAGE">OFF STAGE</option>
                <option value="SPORTS">SPORTS</option>
              </select>
            </label>

            <button
              type="submit"
              className="h-11 rounded-xl bg-[var(--color-primary)] px-5 text-[10px] font-black tracking-widest text-white transition hover:opacity-90"
            >
              APPLY FILTERS
            </button>

            <a
              href="/results"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-[var(--color-border)] px-5 text-[10px] font-black tracking-widest text-[var(--color-muted)] transition hover:bg-[var(--color-hover)]"
            >
              CLEAR
            </a>
          </form>
        </div>

        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-black tracking-widest text-[var(--color-primary)]">
                01
              </span>
              <span className="h-px w-8 bg-[var(--color-border)]" />
              <SectionLabel>RESULT ARCHIVE</SectionLabel>
            </div>

            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Competition Results
            </h2>

            <p className="mt-2 text-sm text-[var(--color-muted)]">
              The published achievements of our participants.
            </p>
          </div>

          {competitions.length > 0 && (
            <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-[10px] font-black tracking-wider text-[var(--color-muted)]">
              {competitions.length} PUBLISHED COMPETITIONS
            </span>
          )}
        </div>

        {error || teamError ? (
          <div className="rounded-3xl border border-red-500/30 bg-red-500/5 p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-2xl text-red-500">
              !
            </div>

            <h2 className="mt-5 text-xl font-black">
              Unable to load results
            </h2>

            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Please try again later.
            </p>
          </div>
        ) : allCompetitions.length === 0 ? (
          <div className="relative overflow-hidden rounded-3xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-16 text-center sm:py-20">
            <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-64 -translate-x-1/2 rounded-full bg-[var(--color-primary)]/10 blur-[70px]" />

            <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-hover)] text-2xl">
              ✦
            </div>

            <h2 className="relative mt-6 text-2xl font-black">
              Results are on their way.
            </h2>

            <p className="relative mx-auto mt-3 max-w-md text-sm leading-7 text-[var(--color-muted)]">
              Competition results will appear here once they
              have been officially published by the organising
              committee.
            </p>

            <div className="relative mt-7 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] px-4 py-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
              <span className="text-[9px] font-black tracking-[0.2em] text-[var(--color-muted)]">
                AWAITING PUBLICATION
              </span>
            </div>
          </div>
        ) : competitions.length === 0 && hasActiveFilters ? (
          <div className="rounded-3xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-14 text-center">
            <h2 className="text-xl font-black">No matching results found.</h2>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Try changing your search or selected filters.
            </p>
            <a
              href="/results"
              className="mt-5 inline-flex rounded-xl border border-[var(--color-border)] px-5 py-3 text-[10px] font-black tracking-widest text-[var(--color-primary)] transition hover:bg-[var(--color-hover)]"
            >
              CLEAR FILTERS
            </a>
          </div>
        ) : (
          <div className="space-y-7">
            {competitions.map((competition, index) => (
              <ResultCard
                key={competition.id}
                competition={competition}
                index={index}
              />
            ))}
          </div>
        )}

        {/* FOOTER */}
        <footer className="mt-20 border-t border-[var(--color-border)] pt-9 text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-[#D6A52D]" />
            <span className="text-xs font-black tracking-[0.3em]">
              WAQOOLU
            </span>
            <span className="h-px w-10 bg-[var(--color-primary)]" />
          </div>

          <p className="mt-4 text-[10px] font-bold tracking-[0.2em] text-[var(--color-muted)]">
            SAFA ARTS FEST 2K27
          </p>

          <p className="mt-2 text-xs text-[var(--color-muted)]">
            Every achievement deserves recognition.
          </p>

          <p className="mt-4 text-[9px] tracking-wider text-[var(--color-muted)]">
            OFFICIAL RESULTS · PUBLISHED BY THE ORGANISING COMMITTEE
          </p>
        </footer>
      </div>
    </main>
  );
}

export default function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<ResultsSearchParams>;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[var(--color-background)] text-[var(--color-muted)]">
          <div className="text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)]" />
            <p className="mt-4 text-xs font-bold tracking-[0.2em]">
              LOADING OFFICIAL RESULTS...
            </p>
          </div>
        </main>
      }
    >
      <ResultsData searchParams={searchParams} />
    </Suspense>
  );
}
