
"use client";

import { useMemo, useState } from "react";

type Participant = {
  id: string;
  full_name: string;
  tag_number: string;
  category_name: string;
  team_name: string;
  registered_competition_ids: string[];
};

type Competition = {
  id: string;
  name: string;
  competition_type: string;
};

type PublicResult = {
  competition_id: string;
  participant_id: string;
  position: number | null;
  grade: string | null;
  points: number | null;
  group_name: string | null;
};

type Props = {
  participants: Participant[];
  categories: string[];
  teams: string[];
  competitions: Competition[];
  results: PublicResult[];
  error?: boolean;
  resultsError?: boolean;
};

const TEAM_COLORS: Record<string, string> = {
  FASAHA: "#168343",
  BALAGHA: "#2463C7",
};

export default function ParticipantsPublicClient({
  participants,
  categories,
  teams,
  competitions,
  results,
  error = false,
  resultsError = false,
}: Props) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [team, setTeam] = useState("ALL");

  const [selectedParticipant, setSelectedParticipant] =
    useState<Participant | null>(null);

  // Filter participants by search, category and team.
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

  // IMPORTANT:
  // Only show competitions in which the selected participant is registered.
  const selectedResults = useMemo(() => {
    if (!selectedParticipant) {
      return [];
    }

    const registeredIds = new Set(
      selectedParticipant.registered_competition_ids ?? []
    );

    return competitions
      .filter((competition) =>
        registeredIds.has(competition.id)
      )
      .map((competition) => {
        const matchingResults = results.filter(
          (result) =>
            result.competition_id === competition.id &&
            result.participant_id === selectedParticipant.id
        );

        return {
          competition,
          results: matchingResults,
        };
      });
  }, [selectedParticipant, competitions, results]);

  const countByTeam = (teamName: string) =>
    participants.filter(
      (participant) =>
        participant.team_name.toUpperCase() ===
        teamName.toUpperCase()
    ).length;

  const hasActiveFilters =
    search.trim() !== "" ||
    category !== "ALL" ||
    team !== "ALL";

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
        {/* PAGE HEADER */}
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

        {/* STATISTICS */}
        <section
          aria-label="Participant statistics"
          className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <StatCard
            title="Total Participants"
            value={participants.length}
            subtitle="Registered participants"
            icon="♙"
          />

          <StatCard
            title="FASAHA"
            value={countByTeam("FASAHA")}
            subtitle="Team participants"
            icon="◆"
            accent={TEAM_COLORS.FASAHA}
          />

          <StatCard
            title="BALAGHA"
            value={countByTeam("BALAGHA")}
            subtitle="Team participants"
            icon="◆"
            accent={TEAM_COLORS.BALAGHA}
          />
        </section>

        {/* SEARCH */}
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

        {/* CATEGORY FILTERS */}
        <section className="mt-10">
          <h2 className="text-lg font-bold">Categories</h2>

          <p
            className="mt-1 text-xs"
            style={{ color: "var(--muted)" }}
          >
            Filter participants by category.
          </p>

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

        {/* TEAM FILTERS */}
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
                    boxShadow: active
                      ? "var(--shadow-md)"
                      : "var(--shadow-sm)",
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
                      <p className="text-3xl font-black tabular-nums">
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

        {/* PARTICIPANT DIRECTORY */}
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
                    {filteredParticipants.map((participant) => {
                      const normalizedTeam =
                        participant.team_name.toUpperCase();

                      const teamColor =
                        TEAM_COLORS[normalizedTeam] ?? "var(--muted)";

                      return (
                        <tr
                          key={participant.id}
                          className="border-t transition-colors duration-200 hover:bg-[var(--hover)]"
                          style={{ borderColor: "var(--border)" }}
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

                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedParticipant(participant)
                                }
                                className="text-left text-sm font-semibold transition hover:underline"
                                style={{ color: "var(--primary)" }}
                                aria-label={`View results for ${participant.full_name}`}
                              >
                                {participant.full_name || "Unnamed"}

                                <span className="ml-2 text-xs opacity-70">
                                  ↗
                                </span>
                              </button>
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

        {/* FOOTER */}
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

      {/* PARTICIPANT RESULTS MODAL */}
      {selectedParticipant && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedParticipant(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="participant-results-title"
            className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-3xl border shadow-2xl"
            style={{
              backgroundColor: "var(--surface)",
              color: "var(--foreground)",
              borderColor: "var(--border)",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div
              className="flex items-start justify-between gap-4 border-b p-5 sm:p-7"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface-muted)",
              }}
            >
              <div className="min-w-0">
                <p
                  className="text-[10px] font-bold tracking-[0.2em]"
                  style={{ color: "var(--primary)" }}
                >
                  WAQOOLU · PARTICIPANT PROFILE
                </p>

                <h2
                  id="participant-results-title"
                  className="mt-2 break-words text-2xl font-black sm:text-3xl"
                >
                  {selectedParticipant.full_name || "Unnamed"}
                </h2>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span
                    className="rounded-lg px-3 py-1.5 font-mono font-bold"
                    style={{
                      backgroundColor: "var(--primary-soft)",
                      color: "var(--primary)",
                    }}
                  >
                    {selectedParticipant.tag_number || "No tag"}
                  </span>

                  <span
                    className="rounded-lg px-3 py-1.5"
                    style={{
                      backgroundColor: "var(--surface)",
                      color: "var(--muted)",
                    }}
                  >
                    {selectedParticipant.category_name || "—"}
                  </span>

                  <span
                    className="rounded-lg px-3 py-1.5"
                    style={{
                      backgroundColor: "var(--surface)",
                      color:
                        TEAM_COLORS[
                          selectedParticipant.team_name.toUpperCase()
                        ] ?? "var(--muted)",
                    }}
                  >
                    {selectedParticipant.team_name || "—"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedParticipant(null)}
                aria-label="Close participant results"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xl transition hover:opacity-70"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface)",
                  color: "var(--muted)",
                }}
              >
                ×
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="max-h-[65vh] overflow-y-auto p-5 sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black">
                    Competition Results
                  </h3>

                  <p
                    className="mt-1 text-xs"
                    style={{ color: "var(--muted)" }}
                  >
                    Published results only
                  </p>
                </div>

                <span
                  className="rounded-full px-3 py-1.5 text-xs font-bold"
                  style={{
                    backgroundColor: "var(--primary-soft)",
                    color: "var(--primary)",
                  }}
                >
                  {selectedResults.length} REGISTERED COMPETITIONS
                </span>
              </div>

              {resultsError ? (
                <div
                  className="rounded-2xl border p-6 text-center"
                  style={{
                    borderColor: "rgba(239, 68, 68, 0.3)",
                    backgroundColor: "var(--surface-muted)",
                  }}
                >
                  <p className="font-bold text-red-500">
                    Unable to load results
                  </p>

                  <p
                    className="mt-2 text-sm"
                    style={{ color: "var(--muted)" }}
                  >
                    Registration or published result data could not
                    be retrieved. Please try again later.
                  </p>
                </div>
              ) : selectedResults.length === 0 ? (
                <div
                  className="rounded-2xl border p-8 text-center"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface-muted)",
                  }}
                >
                  <p className="font-semibold">
                    No registered public competitions found.
                  </p>

                  <p
                    className="mt-2 text-sm"
                    style={{ color: "var(--muted)" }}
                  >
                    This participant has no registered public
                    competitions to display.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedResults.map(
                    ({ competition, results: entries }, index) => {
                      const groupNames = [
                        ...new Set(
                          entries
                            .map((entry) => entry.group_name)
                            .filter(
                              (name): name is string => Boolean(name)
                            )
                        ),
                      ];

                      return (
                        <article
                          key={competition.id}
                          className="rounded-2xl border p-4 sm:p-5"
                          style={{
                            backgroundColor: "var(--surface-muted)",
                            borderColor: "var(--border)",
                          }}
                        >
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div className="flex min-w-0 items-start gap-3">
                              <span
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-black"
                                style={{
                                  backgroundColor: "var(--primary-soft)",
                                  color: "var(--primary)",
                                }}
                              >
                                {index + 1}
                              </span>

                              <div className="min-w-0">
                                <h4 className="break-words text-sm font-bold sm:text-base">
                                  {competition.name}
                                </h4>

                                {groupNames.length > 0 && (
                                  <p
                                    className="mt-1 text-xs"
                                    style={{ color: "var(--muted)" }}
                                  >
                                    Group: {groupNames.join(", ")}
                                  </p>
                                )}
                              </div>
                            </div>

                            {entries.length === 0 ? (
                              <span
                                className="w-fit rounded-full border border-dashed px-3 py-1.5 text-xs font-semibold"
                                style={{
                                  borderColor: "var(--border-strong)",
                                  color: "var(--muted)",
                                }}
                              >
                                Not Entered
                              </span>
                            ) : (
                              <div className="flex flex-wrap gap-2 sm:justify-end">
                                {entries.map((entry, entryIndex) => (
                                  <div
                                    key={`${competition.id}-${entryIndex}`}
                                    className="rounded-xl border px-3 py-2"
                                    style={{
                                      backgroundColor: "var(--surface)",
                                      borderColor: "var(--border)",
                                    }}
                                  >
                                    <p
                                      className="text-sm font-black tabular-nums"
                                      style={{ color: "var(--primary)" }}
                                    >
                                      {entry.points ?? "—"}{" "}
                                      <span className="text-[10px] font-semibold">
                                        PTS
                                      </span>
                                    </p>

                                    <p
                                      className="mt-1 text-[11px]"
                                      style={{ color: "var(--muted)" }}
                                    >
                                      {entry.grade || "No grade"}

                                      {entry.position !== null
                                        ? ` · ${ordinal(entry.position)}`
                                        : ""}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    }
                  )}
                </div>
              )}
            </div>

            {/* MODAL FOOTER */}
            <div
              className="flex justify-end border-t p-4 sm:px-7"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface-muted)",
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedParticipant(null)}
                className="rounded-xl px-5 py-3 text-sm font-bold text-white transition hover:opacity-90"
                style={{ backgroundColor: "var(--primary)" }}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function ordinal(value: number) {
  const remainder100 = value % 100;

  if (remainder100 >= 11 && remainder100 <= 13) {
    return `${value}th`;
  }

  switch (value % 10) {
    case 1:
      return `${value}st`;
    case 2:
      return `${value}nd`;
    case 3:
      return `${value}rd`;
    default:
      return `${value}th`;
  }
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  accent,
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: string;
  accent?: string;
}) {
  const color = accent ?? "var(--primary)";

  return (
    <div
      className="rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: accent ? `${accent}55` : "var(--border)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      <div className="flex items-center justify-between">
        <p
          className="text-sm font-medium"
          style={{ color: "var(--muted)" }}
        >
          {title}
        </p>

        <span
          className="flex h-10 w-10 items-center justify-center rounded-xl text-lg"
          style={{
            backgroundColor: accent
              ? `${accent}18`
              : "var(--primary-soft)",
            color,
          }}
        >
          <span aria-hidden="true">{icon}</span>
        </span>
      </div>

      <h2
        className="mt-5 text-4xl font-black tabular-nums"
        style={{ color: accent ?? "var(--foreground)" }}
      >
        {value}
      </h2>

      <p
        className="mt-2 text-xs"
        style={{ color: "var(--muted-foreground)" }}
      >
        {subtitle}
      </p>
    </div>
  );
}
