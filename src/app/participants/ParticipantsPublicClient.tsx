
"use client";

import { useMemo, useState } from "react";

type Participant = {
  id: string;
  full_name: string;
  tag_number: string;
  category_name: string;
  team_name: string;
};

type Props = {
  participants: Participant[];
  categories: string[];
  teams: string[];
  error?: boolean;
};

const TEAM_COLORS: Record<string, string> = {
  FASAHA: "#168343",
  BALAGHA: "#2463C7",
};

export default function ParticipantsPublicClient({
  participants,
  categories,
  teams,
  error = false,
}: Props) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [team, setTeam] = useState("ALL");

  const filteredParticipants = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return participants
      .filter((participant) => {
        const matchesSearch =
          participant.full_name.toLowerCase().includes(searchText) ||
          participant.tag_number.toLowerCase().includes(searchText);

        const matchesCategory =
          category === "ALL" ||
          participant.category_name === category;

        const matchesTeam =
          team === "ALL" ||
          participant.team_name.toUpperCase() === team.toUpperCase();

        return matchesSearch && matchesCategory && matchesTeam;
      })
      .sort((a, b) =>
        a.tag_number.localeCompare(b.tag_number, undefined, {
          numeric: true,
          sensitivity: "base",
        })
      );
  }, [participants, search, category, team]);

  const countByTeam = (teamName: string) =>
    participants.filter(
      (participant) =>
        participant.team_name.toUpperCase() === teamName.toUpperCase()
    ).length;

  const hasActiveFilters =
    search.trim() !== "" || category !== "ALL" || team !== "ALL";

  function clearFilters() {
    setSearch("");
    setCategory("ALL");
    setTeam("ALL");
  }

  const filterButtonStyle = (active: boolean) => ({
    backgroundColor: active ? "var(--primary)" : "var(--surface)",
    color: active ? "#ffffff" : "var(--muted)",
    borderColor: active ? "var(--primary)" : "var(--border)",
  });

  return (
    <main
      className="min-h-screen px-4 py-12 sm:px-8 sm:py-16"
      style={{
        backgroundColor: "var(--background)",
        color: "var(--foreground)",
      }}
    >
      <div className="mx-auto max-w-7xl">

        {/* =========================================
            PAGE HEADER
        ========================================= */}

        <section>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--primary)" }}
            />

            <p
              className="text-xs font-bold tracking-[0.25em] sm:text-sm"
              style={{ color: "var(--primary)" }}
            >
              SAFA ARTS FEST 2K27
            </p>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                Participants
                <span style={{ color: "var(--primary)" }}>.</span>
              </h1>

              <p
                className="mt-4 max-w-2xl text-sm leading-7 sm:text-base"
                style={{ color: "var(--muted)" }}
              >
                Explore the participants of WAQOOLU. Discover their
                identities, categories, tag numbers and teams.
              </p>
            </div>

            <div
              className="w-fit rounded-full border px-4 py-2 text-xs font-semibold"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--muted)",
              }}
            >
              OFFICIAL PARTICIPANT DIRECTORY
            </div>
          </div>
        </section>

        {/* =========================================
            STATISTICS
        ========================================= */}

        <section
          aria-label="Participant statistics"
          className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {/* Total */}
          <div
            className="rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <div className="flex items-center justify-between">
              <p
                className="text-sm font-medium"
                style={{ color: "var(--muted)" }}
              >
                Total Participants
              </p>

              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl text-lg"
                style={{
                  backgroundColor: "var(--primary-soft)",
                  color: "var(--primary)",
                }}
              >
                <span aria-hidden="true">♙</span>
              </span>
            </div>

            <h2 className="mt-5 text-4xl font-black tabular-nums">
              {participants.length}
            </h2>

            <p
              className="mt-2 text-xs"
              style={{ color: "var(--muted-foreground)" }}
            >
              Registered participants
            </p>
          </div>

          {/* FASAHA */}
          <div
            className="rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: `${TEAM_COLORS.FASAHA}55`,
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <div className="flex items-center justify-between">
              <p
                className="text-sm font-medium"
                style={{ color: "var(--muted)" }}
              >
                FASAHA
              </p>

              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl text-lg"
                style={{
                  backgroundColor: `${TEAM_COLORS.FASAHA}18`,
                  color: TEAM_COLORS.FASAHA,
                }}
              >
                <span aria-hidden="true">◆</span>
              </span>
            </div>

            <h2
              className="mt-5 text-4xl font-black tabular-nums"
              style={{ color: TEAM_COLORS.FASAHA }}
            >
              {countByTeam("FASAHA")}
            </h2>

            <p
              className="mt-2 text-xs"
              style={{ color: "var(--muted-foreground)" }}
            >
              Team participants
            </p>
          </div>

          {/* BALAGHA */}
          <div
            className="rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 sm:col-span-2 lg:col-span-1"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: `${TEAM_COLORS.BALAGHA}55`,
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <div className="flex items-center justify-between">
              <p
                className="text-sm font-medium"
                style={{ color: "var(--muted)" }}
              >
                BALAGHA
              </p>

              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl text-lg"
                style={{
                  backgroundColor: `${TEAM_COLORS.BALAGHA}18`,
                  color: TEAM_COLORS.BALAGHA,
                }}
              >
                <span aria-hidden="true">◆</span>
              </span>
            </div>

            <h2
              className="mt-5 text-4xl font-black tabular-nums"
              style={{ color: TEAM_COLORS.BALAGHA }}
            >
              {countByTeam("BALAGHA")}
            </h2>

            <p
              className="mt-2 text-xs"
              style={{ color: "var(--muted-foreground)" }}
            >
              Team participants
            </p>
          </div>
        </section>

        {/* =========================================
            SEARCH
        ========================================= */}

        <section className="mt-12">
          <div className="mb-4">
            <h2 className="text-lg font-bold">Find Participants</h2>

            <p
              className="mt-1 text-sm"
              style={{ color: "var(--muted)" }}
            >
              Search using a participant name or tag number.
            </p>
          </div>

          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-lg"
              style={{ color: "var(--muted)" }}
            >
              ⌕
            </span>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or tag number..."
              aria-label="Search participants by name or tag number"
              className="w-full rounded-2xl border py-4 pl-12 pr-14 text-sm outline-none transition focus:ring-2"
              style={{
                backgroundColor: "var(--surface)",
                color: "var(--foreground)",
                borderColor: "var(--border)",
                outlineColor: "var(--focus-ring)",
                boxShadow: "var(--shadow-sm)",
              }}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg px-3 py-2 text-sm transition hover:opacity-70"
                style={{
                  color: "var(--muted)",
                  backgroundColor: "var(--surface-muted)",
                }}
              >
                Clear
              </button>
            )}
          </div>
        </section>

        {/* =========================================
            CATEGORY FILTERS
        ========================================= */}

        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">Categories</h2>

              <p
                className="mt-1 text-xs"
                style={{ color: "var(--muted)" }}
              >
                Filter participants by category.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {["ALL", ...categories].map((item) => {
              const active = category === item;

              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => setCategory(item)}
                  aria-pressed={active}
                  className="rounded-full border px-5 py-2.5 text-xs font-bold tracking-wide transition-all duration-200 hover:-translate-y-0.5"
                  style={filterButtonStyle(active)}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </section>

        {/* =========================================
            TEAM FILTERS
        ========================================= */}

        <section className="mt-10">
          <h2 className="text-lg font-bold">Explore Teams</h2>

          <p
            className="mt-1 text-xs"
            style={{ color: "var(--muted)" }}
          >
            Select a team to view its participants.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {teams.map((teamName) => {
              const normalizedName = teamName.toUpperCase();
              const teamColor =
                TEAM_COLORS[normalizedName] ?? "var(--primary)";

              const active = team === normalizedName;
              const total = countByTeam(teamName);

              return (
                <button
                  key={teamName}
                  type="button"
                  onClick={() =>
                    setTeam(active ? "ALL" : normalizedName)
                  }
                  aria-pressed={active}
                  className="group rounded-2xl border p-6 text-left transition-all duration-300 hover:-translate-y-1"
                  style={{
                    backgroundColor: active
                      ? `${teamColor}15`
                      : "var(--surface)",
                    borderColor: active
                      ? teamColor
                      : `${teamColor}55`,
                    boxShadow: active ? "var(--shadow-md)" : "var(--shadow-sm)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <h3
                      className="text-2xl font-black tracking-wide"
                      style={{ color: teamColor }}
                    >
                      {teamName}
                    </h3>

                    <span
                      className="rounded-full px-3 py-1 text-xs font-bold"
                      style={{
                        color: teamColor,
                        backgroundColor: `${teamColor}18`,
                      }}
                    >
                      {active ? "SELECTED" : "VIEW TEAM"}
                    </span>
                  </div>

                  <div className="mt-5 flex items-end justify-between">
                    <div>
                      <p
                        className="text-3xl font-black tabular-nums"
                        style={{ color: "var(--foreground)" }}
                      >
                        {total}
                      </p>

                      <p
                        className="mt-1 text-xs"
                        style={{ color: "var(--muted)" }}
                      >
                        Participants
                      </p>
                    </div>

                    <span
                      className="text-2xl transition-transform duration-300 group-hover:translate-x-1"
                      style={{ color: teamColor }}
                      aria-hidden="true"
                    >
                      →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* =========================================
            PARTICIPANT DIRECTORY
        ========================================= */}

        <section className="mt-14">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p
                className="text-xs font-bold tracking-[0.2em]"
                style={{ color: "var(--primary)" }}
              >
                DIRECTORY
              </p>

              <h2 className="mt-2 text-2xl font-black">
                Participant List
              </h2>

              <p
                className="mt-2 text-sm"
                style={{ color: "var(--muted)" }}
              >
                Official participant records sorted by tag number.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span
                className="rounded-full border px-4 py-2 text-xs font-bold tabular-nums"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface)",
                  color: "var(--foreground)",
                }}
              >
                {filteredParticipants.length} / {participants.length} RECORDS
              </span>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold transition hover:opacity-70"
                  style={{ color: "var(--primary)" }}
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {/* Error state */}
          {error ? (
            <div
              className="rounded-2xl border p-8 text-center sm:p-12"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "rgba(239, 68, 68, 0.3)",
              }}
            >
              <p className="text-lg font-bold text-red-500">
                Unable to load participants
              </p>

              <p
                className="mx-auto mt-3 max-w-md text-sm leading-6"
                style={{ color: "var(--muted)" }}
              >
                Participant records could not be retrieved.
                Please try again later or check the Supabase
                public read permissions.
              </p>
            </div>
          ) : filteredParticipants.length === 0 ? (
            /* Empty state */
            <div
              className="rounded-2xl border border-dashed px-5 py-16 text-center"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border-strong)",
              }}
            >
              <div
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
                style={{
                  backgroundColor: "var(--surface-muted)",
                  color: "var(--muted)",
                }}
              >
                ⌕
              </div>

              <h3 className="mt-5 text-lg font-bold">
                No participants found
              </h3>

              <p
                className="mt-2 text-sm"
                style={{ color: "var(--muted)" }}
              >
                Try another search or change your selected filters.
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 rounded-xl px-5 py-3 text-sm font-bold text-white transition hover:opacity-90"
                  style={{ backgroundColor: "var(--primary)" }}
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            /* Participant table */
            <div
              className="overflow-hidden rounded-2xl border"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left">
                  <thead>
                    <tr
                      className="text-[11px] font-bold tracking-[0.15em]"
                      style={{
                        backgroundColor: "var(--surface-muted)",
                        color: "var(--muted)",
                      }}
                    >
                      <th className="px-6 py-5">TAG NO.</th>
                      <th className="px-6 py-5">PARTICIPANT NAME</th>
                      <th className="px-6 py-5">CATEGORY</th>
                      <th className="px-6 py-5">TEAM</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredParticipants.map((participant, index) => {
                      const normalizedTeam =
                        participant.team_name.toUpperCase();

                      const teamColor =
                        TEAM_COLORS[normalizedTeam] ?? "var(--muted)";

                      return (
                        <tr
                          key={participant.id}
                          className="border-t transition-colors duration-200 hover:bg-[var(--hover)]"
                          style={{
                            borderColor: "var(--border)",
                          }}
                        >
                          <td className="px-6 py-5">
                            <span
                              className="inline-flex rounded-lg px-3 py-1.5 font-mono text-xs font-bold"
                              style={{
                                color: "var(--primary)",
                                backgroundColor: "var(--primary-soft)",
                              }}
                            >
                              {participant.tag_number || "—"}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex items-center gap-3">
                              <span
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold"
                                style={{
                                  backgroundColor: "var(--surface-muted)",
                                  color: "var(--muted)",
                                }}
                              >
                                {participant.full_name
                                  .trim()
                                  .charAt(0)
                                  .toUpperCase() || "?"}
                              </span>

                              <span className="text-sm font-semibold">
                                {participant.full_name || "Unnamed"}
                              </span>
                            </div>
                          </td>

                          <td
                            className="px-6 py-5 text-sm"
                            style={{ color: "var(--muted)" }}
                          >
                            {participant.category_name || "—"}
                          </td>

                          <td className="px-6 py-5">
                            {participant.team_name ? (
                              <span
                                className="inline-flex rounded-full px-3 py-1.5 text-xs font-bold"
                                style={{
                                  color: teamColor,
                                  backgroundColor:
                                    normalizedTeam === "FASAHA"
                                      ? "rgba(22, 131, 67, 0.10)"
                                      : normalizedTeam === "BALAGHA"
                                        ? "rgba(36, 99, 199, 0.10)"
                                        : "var(--surface-muted)",
                                }}
                              >
                                {participant.team_name}
                              </span>
                            ) : (
                              <span
                                className="text-sm"
                                style={{ color: "var(--muted)" }}
                              >
                                —
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Table footer */}
              <div
                className="flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface-muted)",
                }}
              >
                <p
                  className="text-xs"
                  style={{ color: "var(--muted)" }}
                >
                  WAQOOLU · Official Participant Directory
                </p>

                <p
                  className="text-xs font-semibold tabular-nums"
                  style={{ color: "var(--foreground)" }}
                >
                  {filteredParticipants.length} participants displayed
                </p>
              </div>
            </div>
          )}
        </section>

        {/* =========================================
            BOTTOM CREDIT
        ========================================= */}

        <div
          className="mt-12 border-t pt-6 text-center"
          style={{ borderColor: "var(--border)" }}
        >
          <p
            className="text-[10px] font-semibold tracking-[0.2em]"
            style={{ color: "var(--muted-foreground)" }}
          >
            ANWARUL QURAN STUDENTS ASSOCIATION (AQSA)
          </p>
        </div>

      </div>
    </main>
  );
}
