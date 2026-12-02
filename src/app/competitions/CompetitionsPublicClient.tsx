
"use client";

import { useMemo, useState } from "react";

type Competition = {
  id: string;
  name: string;
  competition_category: string;
  competition_section: string;
  competition_type: string;
  eligible_categories: string[];
};

type Props = {
  competitions: Competition[];
  error?: boolean;
};

const competitionCategories = [
  "BIDAYA",
  "THANAVIYYA",
  "ALIYA",
  "KULLIYYA",
];

const competitionSections = ["STAGE", "OFF_STAGE", "SPORTS"];

const sectionLabel = (section: string) => {
  switch (section) {
    case "STAGE":
      return "Stage Competition";
    case "OFF_STAGE":
      return "Off Stage Competition";
    case "SPORTS":
      return "Sports Competition";
    default:
      return "Section not assigned";
  }
};

export default function CompetitionsPublicClient({
  competitions,
  error = false,
}: Props) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All Types");
  const [category, setCategory] = useState("All Categories");
  const [section, setSection] = useState("All Sections");

  const filteredCompetitions = useMemo(() => {
    return competitions.filter((competition) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        competition.name.toLowerCase().includes(searchText) ||
        competition.competition_category.toLowerCase().includes(searchText) ||
        competition.competition_section.toLowerCase().includes(searchText) ||
        competition.eligible_categories.some((item) =>
          item.toLowerCase().includes(searchText)
        );

      const matchesType =
        type === "All Types" ||
        competition.competition_type.toLowerCase() === type.toLowerCase();

      const matchesCategory =
        category === "All Categories" ||
        competition.competition_category === category;

      const matchesSection =
        section === "All Sections" ||
        competition.competition_section === section;

      return (
        matchesSearch &&
        matchesType &&
        matchesCategory &&
        matchesSection
      );
    });
  }, [competitions, search, type, category, section]);

  const visibleCompetitionsCount = competitions.length;

  const filterStyle = {
    backgroundColor: "var(--surface)",
    color: "var(--foreground)",
    borderColor: "var(--border)",
  };

  return (
    <main
      className="min-h-screen px-5 py-16 sm:px-10"
      style={{
        backgroundColor: "var(--background)",
        color: "var(--foreground)",
      }}
    >
      <div className="mx-auto max-w-6xl">
        {/* Page Heading */}
        <div>
          <p
            className="text-sm font-bold tracking-[0.3em]"
            style={{ color: "var(--secondary)" }}
          >
            SAFA ARTS FEST 2K27
          </p>

          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Competitions
          </h1>

          <p
            className="mt-4 max-w-2xl leading-7"
            style={{ color: "var(--muted)" }}
          >
            Explore the competitions of SAFA ARTS FEST 2K27.
            Discover competition categories and participation information.
          </p>
        </div>

        {/* Competition Summary */}
        <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div
            className="rounded-xl border p-5"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Public Competitions
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums">
              {visibleCompetitionsCount}
            </p>
          </div>

          <div
            className="rounded-xl border p-5"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Stage
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums">
              {competitions.filter(
                (item) => item.competition_section === "STAGE"
              ).length}
            </p>
          </div>

          <div
            className="rounded-xl border p-5"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Off Stage
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums">
              {competitions.filter(
                (item) => item.competition_section === "OFF_STAGE"
              ).length}
            </p>
          </div>

          <div
            className="rounded-xl border p-5"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Sports
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums">
              {competitions.filter(
                (item) => item.competition_section === "SPORTS"
              ).length}
            </p>
          </div>
        </div>

        {/* Search and Filters */}
        <div
          className="mt-10 rounded-2xl border p-5 sm:p-6"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold">Find a Competition</h2>
              <p
                className="mt-1 text-sm"
                style={{ color: "var(--muted)" }}
              >
                Search and filter the available competitions.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setType("All Types");
                setCategory("All Categories");
                setSection("All Sections");
              }}
              className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition hover:opacity-70"
              style={{
                color: "var(--secondary)",
                backgroundColor: "var(--hover)",
              }}
            >
              Reset Filters
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search competitions..."
              className="w-full rounded-lg border px-4 py-3 text-sm outline-none transition focus:border-blue-500"
              style={filterStyle}
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border px-4 py-3 text-sm outline-none"
              style={filterStyle}
            >
              <option value="All Categories">All Categories</option>
              {competitionCategories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="w-full rounded-lg border px-4 py-3 text-sm outline-none"
              style={filterStyle}
            >
              <option value="All Sections">All Sections</option>
              {competitionSections.map((item) => (
                <option key={item} value={item}>
                  {sectionLabel(item)}
                </option>
              ))}
            </select>

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-lg border px-4 py-3 text-sm outline-none"
              style={filterStyle}
            >
              <option value="All Types">All Types</option>
              <option value="INDIVIDUAL">Individual</option>
              <option value="GROUP">Group</option>
            </select>
          </div>
        </div>

        {/* Results */}
        {error ? (
          <div
            className="mt-10 rounded-2xl border p-8 text-center"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "rgba(239,68,68,0.3)",
            }}
          >
            <h2 className="text-xl font-bold text-red-500">
              Could not load competitions.
            </h2>
            <p className="mt-3 text-sm" style={{ color: "var(--muted)" }}>
              Please check Supabase permissions and try again.
            </p>
          </div>
        ) : filteredCompetitions.length === 0 ? (
          <div
            className="mt-10 rounded-2xl border border-dashed p-10 text-center"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <h2 className="text-xl font-bold">
              No competitions found.
            </h2>
            <p className="mt-3 text-sm" style={{ color: "var(--muted)" }}>
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCompetitions.map((competition, index) => (
              <article
                key={competition.id}
                className="group relative overflow-hidden rounded-2xl border p-6 transition duration-300 hover:-translate-y-1"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <div
                  className="absolute left-0 top-0 h-1 w-full opacity-70"
                  style={{ backgroundColor: "var(--secondary)" }}
                />

                <div className="flex items-center justify-between gap-3">
                  <span
                    className="rounded-full px-3 py-1 text-xs font-bold"
                    style={{
                      color: "var(--secondary)",
                      backgroundColor: "var(--hover)",
                    }}
                  >
                    {competition.competition_type || "Competition"}
                  </span>

                  <span
                    className="text-xs font-semibold tabular-nums"
                    style={{ color: "var(--muted)" }}
                  >
                    #{String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <p
                  className="mt-5 text-xs font-bold tracking-widest"
                  style={{ color: "var(--muted)" }}
                >
                  COMPETITION
                </p>

                <h2 className="mt-2 text-xl font-bold leading-snug">
                  {competition.name}
                </h2>

                {competition.competition_category && (
                  <p
                    className="mt-3 text-sm font-bold"
                    style={{ color: "var(--secondary)" }}
                  >
                    {competition.competition_category}
                  </p>
                )}

                {competition.competition_section && (
                  <p
                    className="mt-1 text-sm"
                    style={{ color: "var(--muted)" }}
                  >
                    {sectionLabel(competition.competition_section)}
                  </p>
                )}

                <div
                  className="mt-6 border-t pt-5"
                  style={{ borderColor: "var(--border)" }}
                >
                  <h3 className="text-sm font-bold">
                    Eligible Categories
                  </h3>

                  {competition.eligible_categories.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {competition.eligible_categories.map((item) => (
                        <span
                          key={item}
                          className="rounded-lg border px-3 py-1.5 text-xs font-medium"
                          style={{
                            backgroundColor: "var(--hover)",
                            borderColor: "var(--border)",
                            color: "var(--foreground)",
                          }}
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p
                      className="mt-3 text-sm"
                      style={{ color: "var(--muted)" }}
                    >
                      No categories specified.
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {!error && (
          <p
            className="mt-6 text-sm"
            style={{ color: "var(--muted)" }}
          >
            Showing{" "}
            <span className="font-bold" style={{ color: "var(--foreground)" }}>
              {filteredCompetitions.length}
            </span>{" "}
            of {visibleCompetitionsCount} public competitions
          </p>
        )}

        {/* Footer Credit */}
        <div
          className="mt-16 border-t pt-6 text-center"
          style={{ borderColor: "var(--border)" }}
        >
          <p
            className="text-xs font-medium tracking-wide"
            style={{ color: "var(--muted)" }}
          >
            CONDUCTED BY ANWARUL QURAN STUDENTS ASSOCIATION (AQSA)
          </p>
        </div>
      </div>
    </main>
  );
}
