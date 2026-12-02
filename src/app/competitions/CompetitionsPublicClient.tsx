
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
      return "Stage";
    case "OFF_STAGE":
      return "Off Stage";
    case "SPORTS":
      return "Sports";
    default:
      return "Unassigned";
  }
};

const categoryNumber = (category: string) => {
  const index = competitionCategories.indexOf(category);
  return index >= 0 ? String(index + 1).padStart(2, "0") : "—";
};

const sectionColor = (section: string) => {
  switch (section) {
    case "STAGE":
      return "#168343";
    case "OFF_STAGE":
      return "#2463C7";
    case "SPORTS":
      return "#C58B35";
    default:
      return "#888888";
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

  const stageCount = competitions.filter(
    (item) => item.competition_section === "STAGE"
  ).length;

  const offStageCount = competitions.filter(
    (item) => item.competition_section === "OFF_STAGE"
  ).length;

  const sportsCount = competitions.filter(
    (item) => item.competition_section === "SPORTS"
  ).length;

  const individualCount = competitions.filter(
    (item) => item.competition_type === "INDIVIDUAL"
  ).length;

  const hasFilters =
    search !== "" ||
    type !== "All Types" ||
    category !== "All Categories" ||
    section !== "All Sections";

  function resetFilters() {
    setSearch("");
    setType("All Types");
    setCategory("All Categories");
    setSection("All Sections");
  }

  const filterStyle = {
    backgroundColor: "var(--surface)",
    color: "var(--foreground)",
    borderColor: "var(--border)",
  };

  return (
    <main className="competition-page min-h-screen">
      <div className="competition-shell">

        {/* HERO */}
        <section className="competition-hero">
          <div className="hero-decoration hero-decoration-one" />
          <div className="hero-decoration hero-decoration-two" />

          <div className="hero-content">
            <div className="hero-eyebrow">
              <span className="live-dot" />
              SAFA ARTS FEST · 2K27
            </div>

            <div className="hero-title-wrap">
              <p className="hero-overline">DISCOVER YOUR PLATFORM</p>

              <h1 className="hero-title">
                The Art of
                <br />
                <span>Expression.</span>
              </h1>

              <div className="hero-title-decoration">وَقُولُوا</div>
            </div>

            <p className="hero-description">
              Every talent has a stage. Every voice has a story.
              Explore the competitions, discover your category and
              find your moment to shine.
            </p>

            <div className="hero-bottom">
              <a href="#competition-explorer" className="hero-explore">
                EXPLORE COMPETITIONS
                <span>↘</span>
              </a>

              <div className="hero-event-label">
                <span>THE FESTIVAL</span>
                <strong>WAQOOLU 2K27</strong>
              </div>
            </div>
          </div>

          <div className="hero-side-mark" aria-hidden="true">
            <span>W</span>
            <span>Q</span>
            <span>27</span>
          </div>

          <div className="hero-bottom-line">
            <span>01 — DISCOVER</span>
            <span>SAFA QURAN COLLEGE</span>
            <span>WAQOOLU · 2027</span>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="competition-stats" aria-label="Competition statistics">
          <div className="stats-intro">
            <span className="section-kicker">THE ARENA</span>
            <h2>One festival.<br />Many possibilities.</h2>
          </div>

          <div className="stats-grid">
            <div className="stat-item stat-main">
              <span className="stat-number">
                {String(competitions.length).padStart(2, "0")}
              </span>
              <span className="stat-label">PUBLIC EVENTS</span>
            </div>

            <div className="stat-item">
              <span className="stat-number">{String(stageCount).padStart(2, "0")}</span>
              <span className="stat-label">STAGE</span>
            </div>

            <div className="stat-item">
              <span className="stat-number">{String(offStageCount).padStart(2, "0")}</span>
              <span className="stat-label">OFF STAGE</span>
            </div>

            <div className="stat-item">
              <span className="stat-number">{String(sportsCount).padStart(2, "0")}</span>
              <span className="stat-label">SPORTS</span>
            </div>
          </div>
        </section>

        {/* CATEGORY STRIP */}
        <section className="category-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">FOUR DIVISIONS</span>
              <h2>Find your category.</h2>
            </div>

            <span className="section-side-note">
              EXPLORE THE ARENA ↗
            </span>
          </div>

          <div className="category-grid">
            {competitionCategories.map((item, index) => {
              const count = competitions.filter(
                (competition) => competition.competition_category === item
              ).length;

              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => {
                    setCategory(category === item ? "All Categories" : item);
                    document
                      .getElementById("competition-explorer")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`category-tile ${
                    category === item ? "category-active" : ""
                  }`}
                  aria-pressed={category === item}
                >
                  <span className="category-index">
                    0{index + 1}
                  </span>

                  <span className="category-name">
                    {item === "BIDAYA" ? "BIDĀYA" : item}
                  </span>

                  <span className="category-count">
                    {String(count).padStart(2, "0")} EVENTS
                  </span>

                  <span className="category-arrow">↗</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* COMPETITION EXPLORER */}
        <section
          id="competition-explorer"
          className="competition-explorer"
        >
          <div className="explorer-heading">
            <div>
              <span className="section-kicker">THE COMPETITION DIRECTORY</span>
              <h2>Explore the events<span>.</span></h2>
              <p>Find the right competition and discover where you belong.</p>
            </div>

            <div className="explorer-count">
              <strong>{String(filteredCompetitions.length).padStart(2, "0")}</strong>
              <span>RESULTS</span>
            </div>
          </div>

          {/* FILTER PANEL */}
          <div className="filter-panel">
            <div className="filter-topline">
              <div className="filter-title">
                <span className="filter-icon">⌕</span>
                <div>
                  <h3>Find your event</h3>
                  <p>Search and refine the competition list.</p>
                </div>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="reset-button"
                >
                  RESET FILTERS <span>↺</span>
                </button>
              )}
            </div>

            <div className="filter-controls">
              <label className="search-control">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search competitions..."
                  aria-label="Search competitions"
                />
              </label>

              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                style={filterStyle}
                aria-label="Filter by category"
              >
                <option value="All Categories">All Categories</option>
                {competitionCategories.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>

              <select
                value={section}
                onChange={(event) => setSection(event.target.value)}
                style={filterStyle}
                aria-label="Filter by section"
              >
                <option value="All Sections">All Sections</option>
                {competitionSections.map((item) => (
                  <option key={item} value={item}>{sectionLabel(item)}</option>
                ))}
              </select>

              <select
                value={type}
                onChange={(event) => setType(event.target.value)}
                style={filterStyle}
                aria-label="Filter by competition type"
              >
                <option value="All Types">All Types</option>
                <option value="INDIVIDUAL">Individual</option>
                <option value="GROUP">Group</option>
              </select>
            </div>

            <div className="filter-bottomline">
              <span>FILTER BY DIVISION</span>

              <div className="quick-filters">
                <button
                  type="button"
                  onClick={() => setCategory("All Categories")}
                  className={category === "All Categories" ? "quick-active" : ""}
                >
                  ALL
                </button>

                {competitionCategories.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() =>
                      setCategory(category === item ? "All Categories" : item)
                    }
                    className={category === item ? "quick-active" : ""}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RESULTS */}
          {error ? (
            <div className="empty-state error-state">
              <span className="empty-symbol">!</span>
              <h3>Unable to load competitions.</h3>
              <p>Please check your connection and try again later.</p>
            </div>
          ) : filteredCompetitions.length === 0 ? (
            <div className="empty-state">
              <span className="empty-symbol">⌕</span>
              <h3>No competitions found.</h3>
              <p>Try another search or change your filters.</p>

              {hasFilters && (
                <button type="button" onClick={resetFilters}>
                  CLEAR ALL FILTERS ↗
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="results-topline">
                <span>
                  SHOWING <strong>{filteredCompetitions.length}</strong> OF{" "}
                  <strong>{competitions.length}</strong> COMPETITIONS
                </span>
                <span>WAQOOLU · 2K27</span>
              </div>

              <div className="competition-grid">
                {filteredCompetitions.map((competition, index) => {
                  const accent = sectionColor(competition.competition_section);

                  return (
                    <article
                      key={competition.id}
                      className="competition-card"
                      style={{ "--card-accent": accent } as React.CSSProperties}
                    >
                      <div className="card-top">
                        <span className="card-number">
                          {String(index + 1).padStart(2, "0")}
                          <span> / {String(filteredCompetitions.length).padStart(2, "0")}</span>
                        </span>

                        <span className="card-type">
                          {competition.competition_type === "INDIVIDUAL"
                            ? "INDIVIDUAL"
                            : competition.competition_type === "GROUP"
                              ? "GROUP"
                              : "EVENT"}
                        </span>
                      </div>

                      <div className="card-symbol" aria-hidden="true">
                        <span>{categoryNumber(competition.competition_category)}</span>
                        <div />
                      </div>

                      <div className="card-content">
                        <span className="card-overline">
                          {sectionLabel(competition.competition_section).toUpperCase()}
                        </span>

                        <h3>{competition.name}</h3>

                        <div className="card-category">
                          <span className="card-category-dot" />
                          {competition.competition_category || "GENERAL"}
                        </div>
                      </div>

                      <div className="card-bottom">
                        <div>
                          <span className="eligible-label">ELIGIBLE DIVISIONS</span>

                          {competition.eligible_categories.length > 0 ? (
                            <div className="eligible-list">
                              {competition.eligible_categories.map((item) => (
                                <span key={item}>{item}</span>
                              ))}
                            </div>
                          ) : (
                            <span className="no-eligibility">
                              No categories specified
                            </span>
                          )}
                        </div>

                        <span className="card-arrow" aria-hidden="true">
                          ↗
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>

        {/* BOTTOM MESSAGE */}
        <section className="competition-message">
          <span className="message-decoration">و</span>
          <div>
            <span className="section-kicker">YOUR MOMENT. YOUR EXPRESSION.</span>
            <h2>Let your talent<br />speak.</h2>
            <p>
              One platform. Different talents. A festival of expression.
              Welcome to WAQOOLU 2K27.
            </p>
          </div>
          <span className="message-side">WAQOOLU<br />2K27</span>
        </section>

        {/* FOOTER CREDIT */}
        <footer className="competition-footer">
          <div className="footer-brand">
            <span>وَقُولُوا</span>
            <strong>WAQOOLU <i>2K27</i></strong>
          </div>

          <p>
            CONDUCTED BY ANWARUL QURAN STUDENTS ASSOCIATION (AQSA)
          </p>

          <span className="footer-end">END OF DIRECTORY · 2027</span>
        </footer>
      </div>

      <style jsx>{`
        .competition-page {
          background: var(--background);
          color: var(--foreground);
          overflow: hidden;
        }

        .competition-shell {
          width: min(1320px, calc(100% - 48px));
          margin-inline: auto;
          padding: 48px 0 35px;
        }

        .competition-hero {
          min-height: 490px;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          padding: clamp(30px, 6vw, 78px);
          border: 1px solid rgba(22, 131, 67, 0.25);
          border-radius: 5px;
          background:
            radial-gradient(ellipse at 80% 45%, rgba(22, 131, 67, 0.19), transparent 38%),
            radial-gradient(ellipse at 95% 100%, rgba(36, 99, 199, 0.13), transparent 40%),
            var(--surface);
        }

        .hero-content {
          width: min(680px, 100%);
          position: relative;
          z-index: 2;
        }

        .hero-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 9px 13px;
          border: 1px solid var(--border);
          border-radius: 3px;
          color: var(--muted);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.19em;
        }

        .live-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #168343;
          box-shadow: 0 0 12px #168343;
        }

        .hero-title-wrap {
          position: relative;
          margin-top: 42px;
        }

        .hero-overline,
        .section-kicker {
          color: #168343;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 0.24em;
        }

        .hero-title {
          margin-top: 15px;
          font-size: clamp(55px, 8vw, 105px);
          line-height: 0.91;
          font-weight: 950;
          letter-spacing: -0.075em;
        }

        .hero-title > span {
          color: #168343;
        }

        .hero-title-decoration {
          position: absolute;
          right: -100px;
          bottom: 3px;
          color: rgba(22, 131, 67, 0.13);
          font-size: clamp(50px, 9vw, 105px);
          font-weight: 800;
          pointer-events: none;
        }

        .hero-description {
          max-width: 430px;
          margin-top: 26px;
          color: var(--muted);
          font-size: 14px;
          line-height: 1.9;
        }

        .hero-bottom {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 30px;
          margin-top: 35px;
        }

        .hero-explore {
          display: inline-flex;
          align-items: center;
          gap: 22px;
          padding: 15px 19px;
          background: #168343;
          color: white;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 0.12em;
          text-decoration: none;
          transition: background 200ms ease, transform 200ms ease;
        }

        .hero-explore:hover {
          background: #106b35;
          transform: translateY(-3px);
        }

        .hero-explore span {
          font-size: 18px;
        }

        .hero-event-label {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .hero-event-label span {
          color: var(--muted);
          font-size: 8px;
          letter-spacing: 0.2em;
        }

        .hero-event-label strong {
          font-size: 11px;
          letter-spacing: 0.13em;
        }

        .hero-side-mark {
          position: absolute;
          right: 8%;
          top: 50%;
          transform: translateY(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          color: rgba(22, 131, 67, 0.16);
          font-size: clamp(90px, 16vw, 205px);
          font-weight: 950;
          letter-spacing: -0.1em;
          line-height: 0.72;
          pointer-events: none;
          user-select: none;
        }

        .hero-side-mark span:last-child {
          margin-top: 15px;
          color: rgba(36, 99, 199, 0.16);
          font-size: 0.32em;
          letter-spacing: 0.2em;
        }

        .hero-decoration {
          position: absolute;
          width: 300px;
          height: 300px;
          border: 1px solid rgba(22, 131, 67, 0.12);
          border-radius: 50%;
          pointer-events: none;
        }

        .hero-decoration-one {
          right: -120px;
          top: -140px;
          width: 480px;
          height: 480px;
        }

        .hero-decoration-two {
          right: 20px;
          bottom: -220px;
          width: 380px;
          height: 380px;
        }

        .hero-bottom-line {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 14px clamp(20px, 6vw, 78px);
          border-top: 1px solid var(--border);
          color: var(--muted);
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 0.16em;
        }

        /* Statistics */

        .competition-stats {
          display: grid;
          grid-template-columns: 0.8fr 1.8fr;
          gap: 40px;
          align-items: center;
          padding: 65px 0;
          border-bottom: 1px solid var(--border);
        }

        .stats-intro h2 {
          margin-top: 13px;
          font-size: clamp(23px, 3vw, 33px);
          font-weight: 900;
          line-height: 1.12;
          letter-spacing: -0.045em;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
        }

        .stat-item {
          display: flex;
          flex-direction: column;
          gap: 9px;
          padding: 12px 20px;
          border-left: 1px solid var(--border);
        }

        .stat-number {
          font-size: clamp(32px, 4.2vw, 54px);
          font-weight: 950;
          letter-spacing: -0.07em;
          font-variant-numeric: tabular-nums;
        }

        .stat-main .stat-number {
          color: #168343;
        }

        .stat-label {
          color: var(--muted);
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 0.15em;
        }

        /* Categories */

        .category-section {
          padding: 68px 0;
          border-bottom: 1px solid var(--border);
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 20px;
          margin-bottom: 27px;
        }

        .section-heading h2 {
          margin-top: 10px;
          font-size: clamp(27px, 4vw, 42px);
          font-weight: 950;
          letter-spacing: -0.055em;
        }

        .section-side-note {
          color: var(--muted);
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 0.17em;
        }

        .category-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
        }

        .category-tile {
          position: relative;
          min-height: 150px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: space-between;
          padding: 20px;
          overflow: hidden;
          border: 1px solid var(--border);
          border-radius: 3px;
          background: var(--surface);
          color: var(--foreground);
          text-align: left;
          cursor: pointer;
          transition: 220ms ease;
        }

        .category-tile:hover,
        .category-active {
          border-color: #168343;
          background: color-mix(in srgb, #168343 8%, var(--surface));
          transform: translateY(-3px);
        }

        .category-index {
          color: var(--muted);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.15em;
        }

        .category-name {
          font-size: clamp(15px, 1.8vw, 23px);
          font-weight: 950;
          letter-spacing: -0.04em;
        }

        .category-count {
          color: var(--muted);
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 0.12em;
        }

        .category-arrow {
          position: absolute;
          right: 18px;
          top: 16px;
          color: #168343;
          font-size: 17px;
        }

        /* Explorer */

        .competition-explorer {
          padding: 75px 0 65px;
          scroll-margin-top: 35px;
        }

        .explorer-heading {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 30px;
        }

        .explorer-heading h2 {
          margin-top: 10px;
          font-size: clamp(31px, 4.5vw, 50px);
          font-weight: 950;
          letter-spacing: -0.06em;
        }

        .explorer-heading h2 span {
          color: #168343;
        }

        .explorer-heading p {
          margin-top: 10px;
          color: var(--muted);
          font-size: 13px;
        }

        .explorer-count {
          display: flex;
          flex-direction: column;
          align-items: end;
          gap: 3px;
        }

        .explorer-count strong {
          font-size: 38px;
          font-weight: 950;
          letter-spacing: -0.06em;
          font-variant-numeric: tabular-nums;
        }

        .explorer-count span {
          color: var(--muted);
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 0.2em;
        }

        /* Filters */

        .filter-panel {
          padding: 24px;
          border: 1px solid var(--border);
          border-radius: 4px;
          background: var(--surface);
        }

        .filter-topline {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 20px;
        }

        .filter-title {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .filter-icon {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border-radius: 3px;
          background: rgba(22, 131, 67, 0.1);
          color: #168343;
          font-size: 24px;
        }

        .filter-title h3 {
          font-size: 14px;
          font-weight: 900;
        }

        .filter-title p {
          margin-top: 3px;
          color: var(--muted);
          font-size: 11px;
        }

        .reset-button {
          padding: 9px 12px;
          border: 1px solid var(--border);
          border-radius: 3px;
          color: var(--muted);
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 0.1em;
          transition: 200ms ease;
        }

        .reset-button:hover {
          color: #168343;
          border-color: #168343;
        }

        .reset-button span {
          margin-left: 5px;
          font-size: 15px;
        }

        .filter-controls {
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr 1fr;
          gap: 10px;
        }

        .filter-controls input,
        .filter-controls select {
          width: 100%;
          min-width: 0;
          min-height: 47px;
          padding: 0 13px;
          border: 1px solid var(--border);
          border-radius: 3px;
          font-size: 11px;
          outline: none;
          transition: border-color 180ms ease;
        }

        .filter-controls input:focus,
        .filter-controls select:focus {
          border-color: #168343;
        }

        .search-control {
          display: flex;
          align-items: center;
          gap: 9px;
          min-width: 0;
          padding: 0 12px;
          border: 1px solid var(--border);
          border-radius: 3px;
          background: var(--background);
        }

        .search-control > span {
          color: #168343;
          font-size: 22px;
        }

        .search-control input {
          padding: 0;
          border: 0;
          background: transparent;
          color: var(--foreground);
        }

        .search-control input:focus {
          border: 0;
          outline: none;
        }

        .search-control input::placeholder {
          color: var(--muted);
        }

        .filter-bottomline {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-top: 19px;
          padding-top: 16px;
          border-top: 1px solid var(--border);
        }

        .filter-bottomline > span {
          color: var(--muted);
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 0.13em;
        }

        .quick-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }

        .quick-filters button {
          padding: 7px 10px;
          border: 1px solid var(--border);
          border-radius: 2px;
          color: var(--muted);
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 0.08em;
          transition: 180ms ease;
        }

        .quick-filters button:hover,
        .quick-filters .quick-active {
          border-color: #168343;
          background: #168343;
          color: white;
        }

        /* Competition cards */

        .results-topline {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin: 30px 0 14px;
          color: var(--muted);
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 0.13em;
        }

        .results-topline strong {
          color: var(--foreground);
        }

        .competition-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
        }

        .competition-card {
          --card-accent: #168343;
          position: relative;
          min-width: 0;
          display: flex;
          flex-direction: column;
          min-height: 310px;
          padding: 21px;
          overflow: hidden;
          border: 1px solid var(--border);
          border-radius: 4px;
          background: var(--surface);
          transition:
            transform 250ms ease,
            border-color 250ms ease,
            box-shadow 250ms ease;
        }

        .competition-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 3px;
          height: 100%;
          background: var(--card-accent);
          transform: scaleY(0.15);
          transform-origin: top;
          transition: transform 250ms ease;
        }

        .competition-card:hover {
          transform: translateY(-5px);
          border-color: var(--card-accent);
          box-shadow: 0 16px 35px rgba(0, 0, 0, 0.07);
        }

        .competition-card:hover::before {
          transform: scaleY(1);
        }

        .card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .card-number {
          color: var(--foreground);
          font-size: 10px;
          font-weight: 950;
          letter-spacing: 0.1em;
        }

        .card-number span {
          color: var(--muted);
          font-weight: 600;
        }

        .card-type {
          padding: 6px 8px;
          border: 1px solid var(--border);
          border-radius: 2px;
          color: var(--muted);
          font-size: 7px;
          font-weight: 900;
          letter-spacing: 0.12em;
        }

        .card-symbol {
          position: relative;
          width: 47px;
          height: 47px;
          display: grid;
          place-items: center;
          margin-top: 23px;
          border: 1px solid color-mix(in srgb, var(--card-accent) 35%, var(--border));
          background: color-mix(in srgb, var(--card-accent) 8%, var(--surface));
          color: var(--card-accent);
          font-size: 14px;
          font-weight: 950;
        }

        .card-symbol div {
          position: absolute;
          right: -5px;
          bottom: -5px;
          width: 12px;
          height: 12px;
          border: 2px solid var(--surface);
          border-radius: 50%;
          background: var(--card-accent);
        }

        .card-content {
          margin-top: 22px;
        }

        .card-overline {
          color: var(--card-accent);
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 0.17em;
        }

        .card-content h3 {
          margin-top: 8px;
          min-height: 52px;
          font-size: 19px;
          font-weight: 900;
          line-height: 1.3;
          letter-spacing: -0.035em;
          overflow-wrap: anywhere;
        }

        .card-category {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 10px;
          color: var(--muted);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.1em;
        }

        .card-category-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--card-accent);
        }

        .card-bottom {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 10px;
          margin-top: auto;
          padding-top: 17px;
          border-top: 1px solid var(--border);
        }

        .eligible-label {
          color: var(--muted);
          font-size: 7px;
          font-weight: 900;
          letter-spacing: 0.13em;
        }

        .eligible-list {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
          margin-top: 9px;
        }

        .eligible-list span {
          padding: 5px 7px;
          border: 1px solid var(--border);
          border-radius: 2px;
          color: var(--foreground);
          background: var(--background);
          font-size: 8px;
          font-weight: 800;
        }

        .no-eligibility {
          display: block;
          margin-top: 8px;
          color: var(--muted);
          font-size: 9px;
        }

        .card-arrow {
          flex-shrink: 0;
          color: var(--card-accent);
          font-size: 23px;
          transition: transform 200ms ease;
        }

        .competition-card:hover .card-arrow {
          transform: translate(3px, -3px);
        }

        /* Empty and error states */

        .empty-state {
          margin-top: 20px;
          padding: 65px 20px;
          border: 1px dashed var(--border);
          background: var(--surface);
          text-align: center;
        }

        .empty-symbol {
          display: inline-grid;
          place-items: center;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: rgba(22, 131, 67, 0.1);
          color: #168343;
          font-size: 25px;
          font-weight: 900;
        }

        .empty-state h3 {
          margin-top: 17px;
          font-size: 20px;
          font-weight: 900;
        }

        .empty-state p {
          margin-top: 7px;
          color: var(--muted);
          font-size: 12px;
        }

        .empty-state button {
          margin-top: 20px;
          padding: 11px 16px;
          background: #168343;
          color: white;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 0.12em;
        }

        .error-state .empty-symbol {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }

        /* Closing section */

        .competition-message {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          min-height: 270px;
          padding: clamp(25px, 5vw, 55px);
          overflow: hidden;
          border: 1px solid rgba(22, 131, 67, 0.25);
          background:
            radial-gradient(ellipse at 80% 20%, rgba(22, 131, 67, 0.16), transparent 45%),
            var(--surface);
        }

        .competition-message h2 {
          margin-top: 13px;
          font-size: clamp(38px, 6vw, 65px);
          font-weight: 950;
          line-height: 0.95;
          letter-spacing: -0.065em;
        }

        .competition-message p {
          max-width: 400px;
          margin-top: 17px;
          color: var(--muted);
          font-size: 12px;
          line-height: 1.8;
        }

        .message-decoration {
          position: absolute;
          right: 23%;
          top: 50%;
          transform: translateY(-50%);
          color: rgba(22, 131, 67, 0.09);
          font-size: 220px;
          font-weight: 900;
          pointer-events: none;
        }

        .message-side {
          position: relative;
          z-index: 1;
          color: #168343;
          font-size: 12px;
          font-weight: 950;
          line-height: 1.8;
          letter-spacing: 0.18em;
          text-align: right;
        }

        /* Footer */

        .competition-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 18px;
          padding: 30px 0 10px;
        }

        .footer-brand {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .footer-brand > span {
          color: #168343;
          font-size: 16px;
          font-weight: 800;
        }

        .footer-brand strong {
          font-size: 11px;
          font-weight: 950;
          letter-spacing: 0.16em;
        }

        .footer-brand strong i {
          color: #168343;
          font-style: normal;
        }

        .competition-footer p,
        .footer-end {
          color: var(--muted);
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 0.1em;
          text-align: center;
        }

        /* Responsive */

        @media (max-width: 900px) {
          .competition-stats {
            grid-template-columns: 1fr;
            gap: 25px;
          }

          .competition-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .filter-controls {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .competition-shell {
            width: calc(100% - 28px);
            padding-top: 20px;
          }

          .competition-hero {
            min-height: 470px;
            padding: 30px 22px 65px;
          }

          .hero-title-wrap {
            margin-top: 35px;
          }

          .hero-title {
            font-size: clamp(53px, 13vw, 76px);
          }

          .hero-title-decoration {
            right: 0;
            bottom: -30px;
            font-size: 47px;
          }

          .hero-description {
            max-width: 330px;
            font-size: 12px;
          }

          .hero-side-mark {
            right: -5px;
            top: 48%;
            font-size: 100px;
          }

          .hero-bottom {
            gap: 18px;
          }

          .hero-bottom-line {
            padding: 12px 14px;
            font-size: 6px;
            letter-spacing: 0.08em;
          }

          .competition-stats {
            padding: 43px 0;
          }

          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
            row-gap: 15px;
          }

          .stat-item {
            padding: 12px 14px;
          }

          .stat-number {
            font-size: 38px;
          }

          .category-section {
            padding: 45px 0;
          }

          .section-heading {
            align-items: start;
            flex-direction: column;
          }

          .category-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px;
          }

          .category-tile {
            min-height: 125px;
            padding: 15px;
          }

          .category-name {
            font-size: 17px;
          }

          .section-side-note {
            font-size: 7px;
          }

          .competition-explorer {
            padding: 48px 0;
          }

          .explorer-heading h2 {
            font-size: 34px;
          }

          .explorer-heading p {
            max-width: 250px;
            font-size: 11px;
            line-height: 1.6;
          }

          .explorer-count strong {
            font-size: 29px;
          }

          .filter-panel {
            padding: 15px;
          }

          .filter-controls {
            grid-template-columns: 1fr 1fr;
            gap: 8px;
          }

          .filter-controls input,
          .filter-controls select {
            min-height: 44px;
            padding-inline: 9px;
            font-size: 10px;
          }

          .filter-topline {
            align-items: start;
          }

          .filter-title p {
            font-size: 9px;
          }

          .reset-button {
            padding: 8px;
            font-size: 7px;
          }

          .filter-bottomline {
            align-items: start;
            flex-direction: column;
            gap: 10px;
          }

          .quick-filters {
            gap: 5px;
          }

          .quick-filters button {
            padding: 7px 8px;
            font-size: 7px;
          }

          .competition-grid {
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .competition-card {
            min-height: 285px;
          }

          .results-topline {
            font-size: 7px;
          }

          .competition-message {
            min-height: 250px;
            padding: 28px 21px;
          }

          .competition-message h2 {
            font-size: 47px;
          }

          .competition-message p {
            max-width: 270px;
            font-size: 11px;
          }

          .message-decoration {
            right: 0;
            font-size: 140px;
          }

          .message-side {
            font-size: 8px;
          }

          .competition-footer {
            justify-content: center;
            text-align: center;
          }

          .competition-footer p {
            width: 100%;
            line-height: 1.8;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .competition-page *,
          .competition-page *::before,
          .competition-page *::after {
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
            animation-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
