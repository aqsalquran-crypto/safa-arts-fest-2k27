
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "../../utils/supabase-server";
import ParticipantsPublicClient from "./ParticipantsPublicClient";

type Category = {
  id: string;
  name: string;
};

type Team = {
  id: string;
  name: string;
};

type ParticipantRow = {
  id: string;
  full_name: string | null;
  tag_number: string | null;
  category_id: string | null;
  team_id: string | null;
};

type CompetitionRow = {
  id: string;
  name: string;
  competition_type: string | null;
};

type RegistrationRow = {
  competition_id: string;
  participant_id: string;
};

type ResultSetRow = {
  id: string;
  competition_id: string;
};

type ResultEntryRow = {
  id: string;
  result_set_id: string;
  participant_id: string | null;
  group_id: string | null;
  position: number | null;
  grade: string | null;
  points: number | null;
};

type GroupRow = {
  id: string;
  competition_id: string;
  group_name: string;
};

type GroupMemberRow = {
  group_id: string;
  participant_id: string;
};

async function ParticipantsData() {
  await connection();

  const supabase = await createClient();

  const [
    { data: participantRows, error: participantError },
    { data: categoryRows, error: categoryError },
    { data: teamRows, error: teamError },
    { data: competitionRows, error: competitionError },
    { data: registrationRows, error: registrationError },
    { data: resultSetRows, error: resultSetError },
    { data: groupRows, error: groupError },
  ] = await Promise.all([
    supabase
      .from("participants")
      .select("id, full_name, tag_number, category_id, team_id")
      .order("full_name"),

    supabase
      .from("categories")
      .select("id, name")
      .order("name"),

    supabase
      .from("teams")
      .select("id, name")
      .order("name"),

    supabase
      .from("competitions")
      .select("id, name, competition_type")
      .eq("is_public", true)
      .order("created_at", { ascending: true }),

    supabase
      .from("competition_registrations")
      .select("competition_id, participant_id"),

    supabase
      .from("result_sets")
      .select("id, competition_id")
      .eq("status", "PUBLISHED"),

    supabase
      .from("competition_groups")
      .select("id, competition_id, group_name"),
  ]);

  const categoriesData = (categoryRows ?? []) as Category[];
  const teamsData = (teamRows ?? []) as Team[];
  const participantsData = (participantRows ?? []) as ParticipantRow[];
  const competitionsData = (competitionRows ?? []) as CompetitionRow[];
  const registrationsData = (registrationRows ?? []) as RegistrationRow[];
  const resultSetsData = (resultSetRows ?? []) as ResultSetRow[];
  const groupsData = (groupRows ?? []) as GroupRow[];

  const categoryMap = new Map(
    categoriesData.map((item) => [item.id, item.name])
  );

  const teamMap = new Map(
    teamsData.map((item) => [item.id, item.name])
  );

  const competitions = competitionsData.map((item) => ({
    id: item.id,
    name: item.name,
    competition_type: item.competition_type ?? "INDIVIDUAL",
  }));

  const publicCompetitionIds = new Set(
    competitionsData.map((item) => item.id)
  );

  const groupMap = new Map(
    groupsData.map((item) => [item.id, item])
  );

  // Build each participant's registered competition list.
  const registeredCompetitionsByParticipant = new Map<string, Set<string>>();

  function addRegistration(participantId: string, competitionId: string) {
    if (!publicCompetitionIds.has(competitionId)) return;

    const current =
      registeredCompetitionsByParticipant.get(participantId) ??
      new Set<string>();

    current.add(competitionId);
    registeredCompetitionsByParticipant.set(participantId, current);
  }

  // Individual registrations.
  for (const registration of registrationsData) {
    addRegistration(
      registration.participant_id,
      registration.competition_id
    );
  }

  let resultEntries: ResultEntryRow[] = [];
  let groupMembers: GroupMemberRow[] = [];

  let resultsError = Boolean(
    registrationError || resultSetError || groupError
  );

  const resultSetIds = resultSetsData.map((item) => item.id);
  const groupIds = groupsData.map((item) => item.id);

  const [entriesResponse, membersResponse] = await Promise.all([
    resultSetIds.length > 0
      ? supabase
          .from("result_entries")
          .select(
            "id, result_set_id, participant_id, group_id, position, grade, points"
          )
          .in("result_set_id", resultSetIds)
      : Promise.resolve({ data: [], error: null }),

    groupIds.length > 0
      ? supabase
          .from("competition_group_members")
          .select("group_id, participant_id")
          .in("group_id", groupIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (entriesResponse.error || membersResponse.error) {
    resultsError = true;
  } else {
    resultEntries = (entriesResponse.data ?? []) as ResultEntryRow[];
    groupMembers = (membersResponse.data ?? []) as GroupMemberRow[];
  }

  // Group membership also identifies group competition registration.
  const membersByGroup = new Map<string, string[]>();

  for (const member of groupMembers) {
    const current = membersByGroup.get(member.group_id) ?? [];
    current.push(member.participant_id);
    membersByGroup.set(member.group_id, current);

    const group = groupMap.get(member.group_id);

    if (group) {
      addRegistration(member.participant_id, group.competition_id);
    }
  }

  const participants = participantsData.map((item) => ({
    id: item.id,
    full_name: item.full_name ?? "",
    tag_number: item.tag_number ?? "",
    category_name: categoryMap.get(item.category_id ?? "") ?? "",
    team_name: teamMap.get(item.team_id ?? "") ?? "",
    registered_competition_ids: [
      ...(registeredCompetitionsByParticipant.get(item.id) ?? new Set()),
    ],
  }));

  const categories = [
    ...new Set(categoriesData.map((item) => item.name)),
  ];

  const teams = [...new Set(teamsData.map((item) => item.name))];

  const resultSetCompetitionMap = new Map(
    resultSetsData.map((item) => [item.id, item.competition_id])
  );

  type PublicResult = {
    competition_id: string;
    participant_id: string;
    position: number | null;
    grade: string | null;
    points: number | null;
    group_name: string | null;
  };

  const publicResults: PublicResult[] = [];

  for (const entry of resultEntries) {
    const competitionId = resultSetCompetitionMap.get(
      entry.result_set_id
    );

    if (!competitionId || !publicCompetitionIds.has(competitionId)) {
      continue;
    }

    // Individual result.
    if (entry.participant_id) {
      publicResults.push({
        competition_id: competitionId,
        participant_id: entry.participant_id,
        position: entry.position,
        grade: entry.grade,
        points: entry.points,
        group_name: null,
      });
    }

    // Group result: show it for every member of that group.
    if (entry.group_id) {
      const group = groupMap.get(entry.group_id);
      const memberIds = membersByGroup.get(entry.group_id) ?? [];

      for (const participantId of memberIds) {
        publicResults.push({
          competition_id: competitionId,
          participant_id: participantId,
          position: entry.position,
          grade: entry.grade,
          points: entry.points,
          group_name: group?.group_name ?? "Group",
        });
      }
    }
  }

  const hasParticipantError = Boolean(
    participantError ||
      categoryError ||
      teamError ||
      competitionError
  );

  return (
    <ParticipantsPublicClient
      participants={participants}
      categories={categories}
      teams={teams}
      competitions={competitions}
      results={publicResults}
      error={hasParticipantError}
      resultsError={resultsError}
    />
  );
}

function ParticipantsLoading() {
  return (
    <main
      className="flex min-h-screen items-center justify-center"
      style={{
        backgroundColor: "var(--background)",
        color: "var(--foreground)",
      }}
    >
      <div className="text-center">
        <div
          className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-current border-t-transparent"
          style={{ color: "var(--primary)" }}
        />
        <p
          className="mt-4 text-sm"
          style={{ color: "var(--muted)" }}
        >
          Loading participants...
        </p>
      </div>
    </main>
  );
}

export default function ParticipantsPage() {
  return (
    <Suspense fallback={<ParticipantsLoading />}>
      <ParticipantsData />
    </Suspense>
  );
}
