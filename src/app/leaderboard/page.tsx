
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "../../utils/supabase-server";

const categories = [
  { id: "BIDAYA", name: "BIDĀYA", number: "01" },
  { id: "THANAVIYYA", name: "THANAVIYYA", number: "02" },
  { id: "ALIYA", name: "ALIYA", number: "03" },
  { id: "KULLIYYA", name: "KULLIYYA", number: "04" },
];

type Score = {
  id: string;
  category: string;
  fasaha_points: number;
  balagha_points: number;
  competition: { name: string } | null;
};

type SportsScore = {
  team: string;
  points: number;
};

const teams = [
  { name: "FASAHA", color: "#168343", short: "F" },
  { name: "BALAGHA", color: "#2463C7", short: "B" },
];

function formatPoints(points: number) {
  return Number(points).toLocaleString("en-IN");
}

function TeamMark({
  team,
  size = "large",
}: {
  team: (typeof teams)[number];
  size?: "small" | "large";
}) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-2xl border font-black ${
        size === "large"
          ? "h-16 w-16 text-2xl sm:h-20 sm:w-20 sm:text-3xl"
          : "h-10 w-10 text-base"
      }`}
      style={{
        color: team.color,
        borderColor: `${team.color}65`,
        background: `${team.color}18`,
        boxShadow: `0 0 25px ${team.color}18`,
      }}
    >
      {team.short}
    </div>
  );
}

function SectionHeading({
  number,
  eyebrow,
  title,
  description,
}: {
  number: string;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3">
        <span className="text-xs font-black tracking-widest text-[var(--color-primary)]">
          {number}
        </span>
        <span className="h-px w-8 bg-[var(--color-border)]" />
        <span className="text-[10px] font-black tracking-[0.25em] text-[var(--color-muted)]">
          {eyebrow}
        </span>
      </div>

      <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
        {title}
      </h2>

      <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">
        {description}
      </p>
    </div>
  );
}

function ScoreNumber({
  value,
  color,
  large = false,
}: {
  value: number;
  color?: string;
  large?: boolean;
}) {
  return (
    <span
      className={`score-number inline-block font-black tabular-nums tracking-tight ${
        large ? "text-5xl sm:text-7xl" : "text-3xl sm:text-4xl"
      }`}
      style={color ? { color } : undefined}
    >
      {formatPoints(value)}
    </span>
  );
}

function TeamStandingCard({
  team,
  points,
  rank,
  percentage,
}: {
  team: (typeof teams)[number];
  points: number;
  rank: number;
  percentage: number;
}) {
  const isLeader = rank === 1;
  const isLevel = rank === 0;

  return (
    <article
      className="standing-card group relative overflow-hidden rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-1 sm:p-8"
      style={{
        borderColor: `${team.color}${isLeader ? "95" : "55"}`,
        background: `linear-gradient(145deg, ${team.color}1c 0%, var(--color-surface) 75%)`,
        boxShadow: isLeader
          ? `0 0 40px ${team.color}12, inset 0 1px ${team.color}25`
          : "var(--shadow-card)",
      }}
    >
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full opacity-20 blur-[80px] transition-opacity duration-500 group-hover:opacity-40"
        style={{ backgroundColor: team.color }}
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: team.color,
                boxShadow: `0 0 12px ${team.color}`,
              }}
            />
            <span className="text-[10px] font-black tracking-[0.25em] text-[var(--color-muted)]">
              TEAM {team.short}
            </span>
          </div>

          <span
            className="rounded-full border px-3 py-1.5 text-[9px] font-black tracking-widest"
            style={
              isLeader
                ? {
                    color: team.color,
                    borderColor: `${team.color}70`,
                    background: `${team.color}18`,
                  }
                : {
                    color: "var(--color-muted)",
                    borderColor: "var(--color-border)",
                  }
            }
          >
            {isLevel
              ? "POINTS LEVEL"
              : isLeader
                ? "CURRENT LEADER"
                : "CURRENT STANDING"}
          </span>
        </div>

        <div className="mt-7 flex items-center gap-4">
          <TeamMark team={team} />

          <div>
            <h3
              className="text-3xl font-black tracking-tight sm:text-4xl"
              style={{ color: team.color }}
            >
              {team.name}
            </h3>
            <p className="mt-1 text-[10px] font-bold tracking-[0.25em] text-[var(--color-muted)]">
              WAQOOLU 2K27
            </p>
          </div>
        </div>

        <div className="mt-8">
          <p className="text-[10px] font-bold tracking-[0.3em] text-[var(--color-muted)]">
            TOTAL POINTS
          </p>

          <div className="mt-2 flex items-end gap-2">
            <ScoreNumber value={points} color={team.color} large />
            <span className="mb-2 text-xs font-bold tracking-widest text-[var(--color-muted)]">
              PTS
            </span>
          </div>
        </div>

        <div className="mt-8">
          <div className="mb-2 flex justify-between text-[10px] font-bold tracking-widest text-[var(--color-muted)]">
            <span>SHARE OF TOTAL POINTS</span>
            <span>{percentage.toFixed(1)}%</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-[var(--color-border)]">
            <div
              className="score-bar h-full rounded-full"
              style={{
                width: `${percentage}%`,
                backgroundColor: team.color,
                boxShadow: `0 0 14px ${team.color}80`,
              }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

function ComparisonBar({
  first,
  second,
}: {
  first: number;
  second: number;
}) {
  const total = first + second;
  const firstPercentage = total > 0 ? (first / total) * 100 : 0;
  const secondPercentage = total > 0 ? (second / total) * 100 : 0;

  return (
    <div>
      <div className="flex h-4 overflow-hidden rounded-full bg-[var(--color-border)]">
        {total > 0 && (
          <>
            <div
              className="score-bar h-full"
              style={{
                width: `${firstPercentage}%`,
                background: "linear-gradient(90deg, #126b35, #28a85c)",
              }}
            />
            <div
              className="score-bar h-full"
              style={{
                width: `${secondPercentage}%`,
                background: "linear-gradient(90deg, #2463C7, #5794ef)",
              }}
            />
          </>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-4">
        <div>
          <p className="text-[9px] font-black tracking-widest text-[#168343]">
            FASAHA SHARE
          </p>
          <p className="mt-1 text-xl font-black text-[#168343]">
            {firstPercentage.toFixed(1)}%
          </p>
        </div>

        <div className="text-right">
          <p className="text-[9px] font-black tracking-widest text-[#2463C7]">
            BALAGHA SHARE
          </p>
          <p className="mt-1 text-xl font-black text-[#2463C7]">
            {secondPercentage.toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  );
}

async function LeaderboardData() {
  await connection();

  const supabase = await createClient();

  const [
    { data, error },
    { data: sportsData, error: sportsError },
    { count: participantCount, error: participantError },
    { count: competitionCount, error: competitionError },
  ] = await Promise.all([
    supabase
      .from("fest_scores")
      .select(`
        id,
        category,
        fasaha_points,
        balagha_points,
        competition:competitions(name)
      `)
      .order("created_at", { ascending: true }),

    supabase
      .from("sports_team_scores")
      .select("team, points"),

    supabase
      .from("participants")
      .select("*", { count: "exact", head: true }),

    supabase
      .from("competitions")
      .select("*", { count: "exact", head: true }),
  ]);

  if (error) {
    console.error("LEADERBOARD ERROR:", error);
  }

  if (sportsError) {
    console.error("SPORTS SCORE ERROR:", sportsError);
  }

  if (participantError) {
    console.error("PARTICIPANT COUNT ERROR:", participantError);
  }

  if (competitionError) {
    console.error("COMPETITION COUNT ERROR:", competitionError);
  }

  const scores = (data ?? []) as unknown as Score[];
  const sportsScores = (sportsData ?? []) as SportsScore[];

  const getSportsPoints = (team: string) => {
    return sportsScores.find((score) => score.team === team)?.points ?? 0;
  };

  // ARTS POINTS
  const totalFasaha = scores.reduce(
    (sum, score) => sum + Number(score.fasaha_points || 0),
    0
  );

  const totalBalagha = scores.reduce(
    (sum, score) => sum + Number(score.balagha_points || 0),
    0
  );

  // SPORTS POINTS
  const fasahaSports = getSportsPoints("FASAHA");
  const balaghaSports = getSportsPoints("BALAGHA");

  // FINAL OVERALL POINTS = ARTS + SPORTS
  const finalFasaha = totalFasaha + fasahaSports;
  const finalBalagha = totalBalagha + balaghaSports;

  const overallTotal = finalFasaha + finalBalagha;

  const fasahaRank =
    finalFasaha > finalBalagha
      ? 1
      : finalFasaha < finalBalagha
        ? 2
        : 0;

  const balaghaRank =
    finalBalagha > finalFasaha
      ? 1
      : finalBalagha < finalFasaha
        ? 2
        : 0;

  const pointDifference = Math.abs(finalFasaha - finalBalagha);

  const categoryTotals = categories.map((category) => {
    const categoryScores = scores.filter(
      (score) => score.category === category.id
    );

    const fasaha = categoryScores.reduce(
      (sum, score) => sum + Number(score.fasaha_points || 0),
      0
    );

    const balagha = categoryScores.reduce(
      (sum, score) => sum + Number(score.balagha_points || 0),
      0
    );

    return {
      ...category,
      scores: categoryScores,
      fasaha,
      balagha,
      total: fasaha + balagha,
      leader:
        fasaha > balagha
          ? "FASAHA"
          : balagha > fasaha
            ? "BALAGHA"
            : "DRAW",
    };
  });

  const fasahaCategoryWins = categoryTotals.filter(
    (category) => category.leader === "FASAHA"
  ).length;

  const balaghaCategoryWins = categoryTotals.filter(
    (category) => category.leader === "BALAGHA"
  ).length;

  const artsTotal = totalFasaha + totalBalagha;
  const sportsTotal = fasahaSports + balaghaSports;

  return (
    <main className="min-h-screen overflow-hidden bg-[var(--color-background)] text-[var(--color-foreground)]">
      <style>{`
        @keyframes scoreReveal {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes arenaGlow {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.65; }
        }

        @keyframes scanLine {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(300%); }
        }

        .arena-glow {
          animation: arenaGlow 5s ease-in-out infinite;
        }

        .score-scan {
          animation: scanLine 9s linear infinite;
        }

        .score-number {
          animation: scoreReveal 700ms ease-out both;
        }

        .score-bar {
          transition: width 1.1s cubic-bezier(.2,.8,.2,1);
        }

        .standing-card {
          animation: scoreReveal 650ms ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .arena-glow,
          .score-scan,
          .score-number,
          .standing-card {
            animation: none !important;
          }

          .score-bar,
          .standing-card {
            transition: none !important;
          }
        }
      `}</style>

      {/* HERO */}
      <section className="relative isolate overflow-hidden border-b border-[var(--color-border)]">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="arena-glow absolute -left-40 -top-32 h-96 w-96 rounded-full bg-[#168343]/20 blur-[120px]" />
          <div className="arena-glow absolute -right-40 top-0 h-96 w-96 rounded-full bg-[#2463C7]/20 blur-[120px]" />

          <div
            className="absolute inset-0 opacity-[0.045]"
            style={{
              backgroundImage:
                "linear-gradient(var(--color-muted) 1px, transparent 1px), linear-gradient(90deg, var(--color-muted) 1px, transparent 1px)",
              backgroundSize: "42px 42px",
            }}
          />

          <div className="score-scan absolute left-0 right-0 h-24 bg-gradient-to-b from-transparent via-[var(--color-primary)]/5 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-6xl px-5 pb-14 pt-16 sm:px-10 sm:pb-20 sm:pt-24">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-[#168343]" />
              <span className="text-[10px] font-black tracking-[0.25em] text-[var(--color-muted)]">
                WAQOOLU 2K27
              </span>
            </span>

            <span className="text-[10px] font-bold tracking-[0.2em] text-[var(--color-muted)]">
              / FESTIVAL SCOREBOARD
            </span>
          </div>

          <div className="mt-9">
            <p className="text-xs font-black tracking-[0.35em] text-[var(--color-primary)]">
              THE POINTS RACE
            </p>

            <h1 className="mt-4 text-5xl font-black leading-[0.98] tracking-tight sm:text-7xl">
              EVERY
              <br />
              <span className="bg-gradient-to-r from-[#168343] via-[#36a96c] to-[#2463C7] bg-clip-text text-transparent">
                POINT COUNTS.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-[var(--color-muted)] sm:text-base">
              Follow the progress of FASAHA and BALAGHA across arts,
              sports and all four competition categories.
            </p>
          </div>

          {/* FESTIVAL STATISTICS */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "TEAMS", value: "02" },
              { label: "CATEGORIES", value: "04" },
              {
                label: "PARTICIPANTS",
                value: formatPoints(participantCount ?? 0),
              },
              {
                label: "COMPETITIONS",
                value: formatPoints(competitionCount ?? 0),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/80 p-4"
              >
                <p className="text-[9px] font-bold tracking-[0.18em] text-[var(--color-muted)] sm:text-[10px]">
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

      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-10 sm:py-20">
        {/* PROVISIONAL NOTICE */}
        <div className="mb-10 flex gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-hover)] text-lg">
            <span>ℹ</span>
          </div>

          <div>
            <p className="text-xs font-black tracking-[0.15em]">
              PROVISIONAL STANDINGS
            </p>
            <p className="mt-1 text-xs leading-6 text-[var(--color-muted)]">
              These scores show the current points position only. Official
              champions will be declared by the SAFA Arts Fest organising
              committee.
            </p>
          </div>
        </div>

        {/* OVERALL STANDINGS */}
        <section>
          <SectionHeading
            number="01"
            eyebrow="OVERALL COMPETITION"
            title="Current Team Standings"
            description="The combined points earned by both teams across arts and sports."
          />

          <div className="grid gap-5 sm:grid-cols-2 sm:items-center">
            <TeamStandingCard
              team={teams[0]}
              points={finalFasaha}
              rank={fasahaRank}
              percentage={
                overallTotal > 0
                  ? (finalFasaha / overallTotal) * 100
                  : 0
              }
            />

            <TeamStandingCard
              team={teams[1]}
              points={finalBalagha}
              rank={balaghaRank}
              percentage={
                overallTotal > 0
                  ? (finalBalagha / overallTotal) * 100
                  : 0
              }
            />
          </div>

          {finalFasaha === finalBalagha ? (
            <div className="mt-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-center">
              <p className="text-sm font-black tracking-widest text-[var(--color-primary)]">
                POINTS LEVEL
              </p>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                Both teams currently have the same number of points.
              </p>
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] font-bold tracking-[0.25em] text-[var(--color-muted)]">
                  CURRENT POINT DIFFERENCE
                </p>

                <p className="mt-1 text-2xl font-black tabular-nums">
                  {formatPoints(pointDifference)}
                  <span className="ml-2 text-xs tracking-widest text-[var(--color-muted)]">
                    POINTS
                  </span>
                </p>
              </div>

              <p className="mt-3 text-xs font-bold tracking-wider sm:mt-0">
                <span
                  style={{
                    color: finalFasaha > finalBalagha ? "#168343" : "#2463C7",
                  }}
                >
                  {finalFasaha > finalBalagha ? "FASAHA" : "BALAGHA"}
                </span>{" "}
                <span className="text-[var(--color-muted)]">
                  CURRENTLY LEADING
                </span>
              </p>
            </div>
          )}
        </section>

        {/* POINTS RACE */}
        <section className="mt-16">
          <SectionHeading
            number="02"
            eyebrow="HEAD TO HEAD"
            title="The Points Race"
            description="A visual comparison of the combined team scores."
          />

          <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-8">
            <div className="mb-7 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <TeamMark team={teams[0]} size="small" />
                <span className="text-xs font-black text-[#168343] sm:text-sm">
                  FASAHA
                </span>
              </div>

              <span className="text-[10px] font-black tracking-[0.3em] text-[var(--color-muted)]">
                VS
              </span>

              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-[#2463C7] sm:text-sm">
                  BALAGHA
                </span>
                <TeamMark team={teams[1]} size="small" />
              </div>
            </div>

            <ComparisonBar first={finalFasaha} second={finalBalagha} />

            <div className="mt-7 grid grid-cols-2 gap-4 border-t border-[var(--color-border)] pt-6">
              <div>
                <p className="text-[10px] font-bold tracking-widest text-[var(--color-muted)]">
                  FASAHA TOTAL
                </p>
                <p className="mt-1 text-2xl font-black tabular-nums text-[#168343]">
                  {formatPoints(finalFasaha)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-bold tracking-widest text-[var(--color-muted)]">
                  BALAGHA TOTAL
                </p>
                <p className="mt-1 text-2xl font-black tabular-nums text-[#2463C7]">
                  {formatPoints(finalBalagha)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ARTS AND SPORTS CONTRIBUTION */}
        <section className="mt-16">
          <SectionHeading
            number="03"
            eyebrow="POINT SOURCES"
            title="Where Points Come From"
            description="See how arts and sports contribute to the overall team totals."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            {teams.map((team) => {
              const isFasaha = team.name === "FASAHA";
              const artsPoints = isFasaha ? totalFasaha : totalBalagha;
              const sportsPoints = isFasaha ? fasahaSports : balaghaSports;
              const totalPoints = isFasaha ? finalFasaha : finalBalagha;

              return (
                <div
                  key={team.name}
                  className="relative overflow-hidden rounded-2xl border bg-[var(--color-surface)] p-6"
                  style={{ borderColor: `${team.color}55` }}
                >
                  <div
                    className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-20 blur-3xl"
                    style={{ backgroundColor: team.color }}
                  />

                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <TeamMark team={team} size="small" />
                        <div>
                          <p className="text-[9px] font-bold tracking-widest text-[var(--color-muted)]">
                            TEAM CONTRIBUTION
                          </p>
                          <h3
                            className="mt-1 text-lg font-black"
                            style={{ color: team.color }}
                          >
                            {team.name}
                          </h3>
                        </div>
                      </div>

                      <p
                        className="text-2xl font-black tabular-nums"
                        style={{ color: team.color }}
                      >
                        {formatPoints(totalPoints)}
                      </p>
                    </div>

                    <div className="mt-7 space-y-5">
                      <div>
                        <div className="mb-2 flex justify-between text-xs">
                          <span className="font-bold text-[var(--color-muted)]">
                            ARTS
                          </span>
                          <span className="font-black tabular-nums">
                            {formatPoints(artsPoints)}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[var(--color-border)]">
                          <div
                            className="score-bar h-full rounded-full"
                            style={{
                              width:
                                totalPoints > 0
                                  ? `${(artsPoints / totalPoints) * 100}%`
                                  : "0%",
                              backgroundColor: team.color,
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-2 flex justify-between text-xs">
                          <span className="font-bold text-[var(--color-muted)]">
                            SPORTS
                          </span>
                          <span className="font-black tabular-nums">
                            {formatPoints(sportsPoints)}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[var(--color-border)]">
                          <div
                            className="score-bar h-full rounded-full"
                            style={{
                              width:
                                totalPoints > 0
                                  ? `${(sportsPoints / totalPoints) * 100}%`
                                  : "0%",
                              backgroundColor: team.color,
                              opacity: 0.65,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
              <p className="text-[9px] font-bold tracking-widest text-[var(--color-muted)]">
                TOTAL ARTS POINTS
              </p>
              <p className="mt-2 text-2xl font-black tabular-nums">
                {formatPoints(artsTotal)}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
              <p className="text-[9px] font-bold tracking-widest text-[var(--color-muted)]">
                TOTAL SPORTS POINTS
              </p>
              <p className="mt-2 text-2xl font-black tabular-nums">
                {formatPoints(sportsTotal)}
              </p>
            </div>
          </div>
        </section>

        {/* CATEGORY STANDINGS */}
        <section className="mt-16">
          <SectionHeading
            number="04"
            eyebrow="BATTLE BY CATEGORY"
            title="Category Standings"
            description="Current team points in each of the four categories. These are category leads, not official awards."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            {categoryTotals.map((category) => {
              const leaderTeam =
                category.leader === "FASAHA"
                  ? teams[0]
                  : category.leader === "BALAGHA"
                    ? teams[1]
                    : null;

              const total = category.total;

              return (
                <article
                  key={category.id}
                  className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] p-5">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-[var(--color-primary)]">
                        {category.number}
                      </span>
                      <h3 className="text-lg font-black">
                        {category.name}
                      </h3>
                    </div>

                    <span
                      className="rounded-full border px-3 py-1.5 text-[9px] font-black tracking-wider"
                      style={
                        leaderTeam
                          ? {
                              color: leaderTeam.color,
                              borderColor: `${leaderTeam.color}65`,
                              backgroundColor: `${leaderTeam.color}12`,
                            }
                          : {
                              color: "var(--color-muted)",
                              borderColor: "var(--color-border)",
                            }
                      }
                    >
                      {category.leader === "DRAW"
                        ? "POINTS LEVEL"
                        : `${category.leader} LEADS`}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-[9px] font-black tracking-wider text-[#168343]">
                          FASAHA
                        </p>
                        <p className="mt-2 text-3xl font-black tabular-nums text-[#168343]">
                          {formatPoints(category.fasaha)}
                        </p>
                      </div>

                      <div>
                        <p className="text-[9px] font-black tracking-wider text-[#2463C7]">
                          BALAGHA
                        </p>
                        <p className="mt-2 text-3xl font-black tabular-nums text-[#2463C7]">
                          {formatPoints(category.balagha)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex h-2 overflow-hidden rounded-full bg-[var(--color-border)]">
                      {total > 0 && (
                        <>
                          <div
                            className="score-bar h-full"
                            style={{
                              width: `${(category.fasaha / total) * 100}%`,
                              backgroundColor: "#168343",
                            }}
                          />
                          <div
                            className="score-bar h-full"
                            style={{
                              width: `${(category.balagha / total) * 100}%`,
                              backgroundColor: "#2463C7",
                            }}
                          />
                        </>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between text-[10px] font-semibold text-[var(--color-muted)]">
                      <span>{category.scores.length} SCORE RECORDS</span>
                      <span>{formatPoints(total)} TOTAL PTS</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#168343]/30 bg-[#168343]/[0.06] p-4">
              <p className="text-[9px] font-bold tracking-widest text-[#168343]">
                CATEGORY LEADS
              </p>
              <p className="mt-2 text-3xl font-black text-[#168343]">
                {fasahaCategoryWins}
              </p>
              <p className="mt-1 text-[10px] text-[var(--color-muted)]">
                FASAHA
              </p>
            </div>

            <div className="rounded-2xl border border-[#2463C7]/30 bg-[#2463C7]/[0.06] p-4">
              <p className="text-[9px] font-bold tracking-widest text-[#2463C7]">
                CATEGORY LEADS
              </p>
              <p className="mt-2 text-3xl font-black text-[#2463C7]">
                {balaghaCategoryWins}
              </p>
              <p className="mt-1 text-[10px] text-[var(--color-muted)]">
                BALAGHA
              </p>
            </div>
          </div>
        </section>

        {/* COMPETITION BREAKDOWN */}
        <section className="mt-16">
          <SectionHeading
            number="05"
            eyebrow="DETAILED SCORE RECORDS"
            title="Competition Breakdown"
            description="Explore the team-wise points recorded under each category."
          />

          <div className="space-y-4">
            {categoryTotals.map((category) => (
              <details
                key={category.id}
                className="group overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 transition-colors hover:bg-[var(--color-hover)] [&::-webkit-details-marker]:hidden">
                  <div>
                    <p className="text-[9px] font-bold tracking-[0.2em] text-[var(--color-primary)]">
                      CATEGORY {category.number}
                    </p>
                    <h3 className="mt-1 text-base font-black">
                      {category.name}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--color-muted)]">
                      {category.scores.length} score records
                    </p>
                  </div>

                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] text-lg text-[var(--color-muted)] transition-transform duration-300 group-open:rotate-180">
                    ↓
                  </span>
                </summary>

                <div className="overflow-x-auto border-t border-[var(--color-border)]">
                  <table className="w-full min-w-[460px] text-left">
                    <thead className="bg-[var(--color-hover)] text-[10px] font-bold tracking-wider text-[var(--color-muted)]">
                      <tr>
                        <th className="px-5 py-4">COMPETITION</th>
                        <th className="px-5 py-4 text-right">FASAHA</th>
                        <th className="px-5 py-4 text-right">BALAGHA</th>
                      </tr>
                    </thead>

                    <tbody>
                      {category.scores.length === 0 ? (
                        <tr>
                          <td
                            colSpan={3}
                            className="px-5 py-8 text-center text-sm text-[var(--color-muted)]"
                          >
                            No scores published yet.
                          </td>
                        </tr>
                      ) : (
                        category.scores.map((score) => (
                          <tr
                            key={score.id}
                            className="border-t border-[var(--color-border)] transition-colors hover:bg-[var(--color-hover)]"
                          >
                            <td className="px-5 py-4 text-sm font-semibold">
                              {score.competition?.name ?? "Competition"}
                            </td>

                            <td className="px-5 py-4 text-right text-sm font-black tabular-nums text-[#168343]">
                              {formatPoints(
                                Number(score.fasaha_points || 0)
                              )}
                            </td>

                            <td className="px-5 py-4 text-right text-sm font-black tabular-nums text-[#2463C7]">
                              {formatPoints(
                                Number(score.balagha_points || 0)
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-20 border-t border-[var(--color-border)] pt-8 text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-[#168343]" />
            <span className="text-xs font-black tracking-[0.3em]">
              FASAHA <span className="text-[var(--color-muted)]">×</span>{" "}
              BALAGHA
            </span>
            <span className="h-px w-10 bg-[#2463C7]" />
          </div>

          <p className="mt-4 text-[10px] font-bold tracking-[0.2em] text-[var(--color-muted)]">
            WAQOOLU · SAFA ARTS FEST 2K27
          </p>

          <p className="mt-2 text-xs text-[var(--color-muted)]">
            Every point tells a story.
          </p>

          <p className="mt-3 text-[9px] tracking-wider text-[var(--color-muted)]">
            CURRENT STANDINGS · OFFICIAL RESULTS SUBJECT TO DECLARATION
          </p>
        </footer>
      </div>
    </main>
  );
}

export default function LeaderboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] text-[var(--color-muted)]">
          <div className="text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)]" />
            <p className="mt-4 text-xs font-bold tracking-[0.2em]">
              LOADING SCOREBOARD...
            </p>
          </div>
        </div>
      }
    >
      <LeaderboardData />
    </Suspense>
  );
}
