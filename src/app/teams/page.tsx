
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "../../utils/supabase-server";

type Participant = {
  id: string;
  full_name: string | null;
  tag_number: string | null;
  team_id: string | null;
};

type TeamRow = {
  id: string;
  name: string;
  color: string | null;
  logo_url: string | null;
  introduction: string | null;
  manager: { full_name: string | null } | null;
  captain: { full_name: string | null } | null;
  vice_captain: { full_name: string | null } | null;
};

async function TeamsData() {
  await connection();

  const supabase = await createClient();

  const [
    { data: teamRows, error: teamError },
    { data: participantRows, error: participantError },
  ] = await Promise.all([
    supabase
      .from("teams")
      .select(`
        id,
        name,
        color,
        logo_url,
        introduction,
        manager:participants!teams_manager_id_fkey (
          full_name
        ),
        captain:participants!teams_captain_id_fkey (
          full_name
        ),
        vice_captain:participants!teams_vice_captain_id_fkey (
          full_name
        )
      `)
      .order("name"),

    supabase
      .from("participants")
      .select("id, full_name, tag_number, team_id")
      .order("tag_number"),
  ]);

  if (teamError || participantError) {
    return (
      <main
        className="min-h-screen px-5 py-16 sm:px-10"
        style={{
          backgroundColor: "var(--background)",
          color: "var(--foreground)",
        }}
      >
        <div className="mx-auto max-w-7xl">
          <p
            className="text-xs font-bold tracking-[0.25em]"
            style={{ color: "var(--primary)" }}
          >
            SAFA ARTS FEST 2K27
          </p>

          <h1 className="mt-4 text-4xl font-black sm:text-5xl">
            Our Teams
          </h1>

          <div
            className="mt-10 rounded-2xl border p-8"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "rgba(239, 68, 68, 0.3)",
            }}
          >
            <h2 className="font-bold text-red-500">
              Unable to load team information
            </h2>

            <p
              className="mt-3 text-sm leading-6"
              style={{ color: "var(--muted)" }}
            >
              Team information could not be retrieved.
              Please check Supabase public read permissions
              and try again.
            </p>
          </div>
        </div>
      </main>
    );
  }

  const teams = (teamRows ?? []) as unknown as TeamRow[];
  const participants = (participantRows ?? []) as Participant[];

  const totalMembers = participants.filter(
    (participant) => participant.team_id !== null
  ).length;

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
          <div className="flex items-center gap-3">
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

          <div className="mt-5">
            <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
              Our Teams
              <span style={{ color: "var(--primary)" }}>.</span>
            </h1>

            <p
              className="mt-4 max-w-2xl text-sm leading-7 sm:text-base"
              style={{ color: "var(--muted)" }}
            >
              Meet the teams of WAQOOLU. Discover their
              identity, leadership and members as they come
              together for SAFA ARTS FEST 2K27.
            </p>
          </div>
        </section>

        {/* =========================================
            TEAM STATISTICS
        ========================================= */}

        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          <div
            className="rounded-2xl border p-6"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <p
              className="text-sm"
              style={{ color: "var(--muted)" }}
            >
              Total Teams
            </p>

            <p className="mt-3 text-4xl font-black tabular-nums">
              {teams.length}
            </p>
          </div>

          <div
            className="rounded-2xl border p-6"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <p
              className="text-sm"
              style={{ color: "var(--muted)" }}
            >
              Total Participants
            </p>

            <p className="mt-3 text-4xl font-black tabular-nums">
              {participants.length}
            </p>
          </div>

          <div
            className="rounded-2xl border p-6"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <p
              className="text-sm"
              style={{ color: "var(--muted)" }}
            >
              Assigned to Teams
            </p>

            <p className="mt-3 text-4xl font-black tabular-nums">
              {totalMembers}
            </p>
          </div>
        </section>

        {/* =========================================
            TEAM PROFILES
        ========================================= */}

        {teams.length === 0 ? (
          <div
            className="mt-12 rounded-2xl border border-dashed p-12 text-center"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border-strong)",
            }}
          >
            <h2 className="text-xl font-bold">
              No teams available
            </h2>

            <p
              className="mt-3 text-sm"
              style={{ color: "var(--muted)" }}
            >
              Team information will appear here once teams
              have been added.
            </p>
          </div>
        ) : (
          <section className="mt-12 grid items-start gap-6 lg:grid-cols-2">
            {teams.map((team) => {
              const color = team.color || "#168343";

              const members = participants
                .filter(
                  (participant) => participant.team_id === team.id
                )
                .sort((a, b) =>
                  (a.tag_number ?? "").localeCompare(
                    b.tag_number ?? "",
                    undefined,
                    {
                      numeric: true,
                      sensitivity: "base",
                    }
                  )
                );

              const leadership = [
                {
                  role: "Manager",
                  name: team.manager?.full_name || "Not assigned",
                },
                {
                  role: "Captain",
                  name: team.captain?.full_name || "Not assigned",
                },
                {
                  role: "Vice-Captain",
                  name: team.vice_captain?.full_name || "Not assigned",
                },
              ];

              return (
                <article
                  key={team.id}
                  className="overflow-hidden rounded-3xl border transition-all duration-300 hover:-translate-y-1"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: `${color}55`,
                    boxShadow: "var(--shadow-sm)",
                  }}
                >
                  {/* Team color header */}
                  <div
                    className="h-1.5 w-full"
                    style={{ backgroundColor: color }}
                  />

                  <div className="p-6 sm:p-8">

                    {/* Team identity */}
                    <div className="flex items-center gap-5">
                      {team.logo_url ? (
                        <img
                          src={team.logo_url}
                          alt={`${team.name} logo`}
                          className="h-16 w-16 shrink-0 rounded-2xl border object-cover sm:h-20 sm:w-20"
                          style={{
                            borderColor: `${color}55`,
                            backgroundColor: "var(--surface-muted)",
                          }}
                        />
                      ) : (
                        <div
                          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-black text-white sm:h-20 sm:w-20"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        >
                          {team.name.charAt(0)}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p
                          className="text-[10px] font-bold tracking-[0.2em]"
                          style={{ color: "var(--muted)" }}
                        >
                          OFFICIAL TEAM
                        </p>

                        <h2
                          className="mt-2 break-words text-3xl font-black tracking-tight sm:text-4xl"
                          style={{ color }}
                        >
                          {team.name}
                        </h2>
                      </div>

                      <div
                        className="hidden rounded-xl px-3 py-2 text-xs font-bold sm:block"
                        style={{
                          color,
                          backgroundColor: `${color}15`,
                        }}
                      >
                        {members.length} MEMBERS
                      </div>
                    </div>

                    {/* Introduction */}
                    <p
                      className="mt-6 text-sm leading-7"
                      style={{ color: "var(--muted)" }}
                    >
                      {team.introduction ||
                        "A team of SAFA ARTS FEST 2K27."}
                    </p>

                    {/* Team statistics */}
                    <div
                      className="mt-7 flex items-center justify-between rounded-2xl p-5"
                      style={{
                        backgroundColor: `${color}10`,
                        border: `1px solid ${color}30`,
                      }}
                    >
                      <div>
                        <p
                          className="text-xs font-medium"
                          style={{ color: "var(--muted)" }}
                        >
                          TOTAL PARTICIPANTS
                        </p>

                        <p
                          className="mt-2 text-3xl font-black tabular-nums"
                          style={{ color }}
                        >
                          {members.length}
                        </p>
                      </div>

                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-xl text-xl"
                        style={{
                          backgroundColor: `${color}18`,
                          color,
                        }}
                        aria-hidden="true"
                      >
                        ◆
                      </div>
                    </div>

                    {/* Leadership */}
                    <div
                      className="mt-8 border-t pt-6"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-base font-bold">
                          Team Leadership
                        </h3>

                        <span
                          className="text-[10px] font-bold tracking-wider"
                          style={{ color: "var(--muted)" }}
                        >
                          LEADERS
                        </span>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        {leadership.map((leader) => (
                          <div
                            key={leader.role}
                            className="min-w-0 rounded-xl p-4"
                            style={{
                              backgroundColor: "var(--surface-muted)",
                            }}
                          >
                            <p
                              className="text-[10px] font-bold tracking-wider"
                              style={{ color: "var(--muted)" }}
                            >
                              {leader.role.toUpperCase()}
                            </p>

                            <p className="mt-2 break-words text-sm font-semibold">
                              {leader.name}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Members */}
                    <div
                      className="mt-8 border-t pt-6"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-base font-bold">
                          Team Members
                        </h3>

                        <span
                          className="rounded-full px-3 py-1 text-xs font-bold tabular-nums"
                          style={{
                            backgroundColor: `${color}15`,
                            color,
                          }}
                        >
                          {members.length} Members
                        </span>
                      </div>

                      {members.length === 0 ? (
                        <p
                          className="mt-5 rounded-xl p-5 text-center text-sm"
                          style={{
                            backgroundColor: "var(--surface-muted)",
                            color: "var(--muted)",
                          }}
                        >
                          No participants assigned to this team yet.
                        </p>
                      ) : (
                        <div
                          className="mt-4 max-h-[360px] overflow-y-auto overflow-x-hidden rounded-xl border"
                          style={{ borderColor: "var(--border)" }}
                        >
                          {members.map((member, index) => (
                            <div
                              key={member.id}
                              className="flex items-center justify-between gap-4 border-b px-4 py-3.5 last:border-b-0 transition-colors hover:bg-[var(--hover)]"
                              style={{ borderColor: "var(--border)" }}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                                  style={{
                                    backgroundColor: `${color}15`,
                                    color,
                                  }}
                                >
                                  {String(index + 1).padStart(2, "0")}
                                </span>

                                <span className="truncate text-sm font-medium">
                                  {member.full_name || "Unnamed"}
                                </span>
                              </div>

                              <span
                                className="shrink-0 rounded-lg px-2.5 py-1 font-mono text-xs font-semibold"
                                style={{
                                  backgroundColor: "var(--surface-muted)",
                                  color: "var(--muted)",
                                }}
                              >
                                {member.tag_number || "—"}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* =========================================
            FOOTER CREDIT
        ========================================= */}

        <div
          className="mt-14 border-t pt-7 text-center"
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

/* =========================================
   LOADING STATE
========================================= */

function TeamsLoading() {
  return (
    <main
      className="flex min-h-screen items-center justify-center px-5"
      style={{
        backgroundColor: "var(--background)",
        color: "var(--foreground)",
      }}
    >
      <div className="flex flex-col items-center gap-4">
        <div
          className="h-10 w-10 animate-spin rounded-full border-4 border-transparent"
          style={{
            borderTopColor: "var(--primary)",
            borderRightColor: "var(--primary)",
          }}
        />

        <p
          className="text-sm font-medium"
          style={{ color: "var(--muted)" }}
        >
          Loading teams...
        </p>

        <p
          className="text-xs"
          style={{ color: "var(--muted-foreground)" }}
        >
          WAQOOLU · SAFA ARTS FEST 2K27
        </p>
      </div>
    </main>
  );
}

export default function TeamsPage() {
  return (
    <Suspense fallback={<TeamsLoading />}>
      <TeamsData />
    </Suspense>
  );
}
