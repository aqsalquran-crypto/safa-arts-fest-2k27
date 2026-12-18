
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

type PublicResult = {
  competition_id: string;
  participant_id: string;
  position: number | null;
  grade: string | null;
  points: number | null;
  group_name: string | null;
};

async function ParticipantsData() {
  await connection();

  const supabase = await createClient();

  // Fetch the main participant and competition data.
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

  // Safely normalize database responses.
  const categoriesData = (categoryRows ?? []) as Category[];
  const teamsData = (teamRows ?? []) as Team[];
  const participantsData = (participantRows ?? []) as ParticipantRow[];
  const competitionsData = (competitionRows ?? []) as CompetitionRow[];
  const registrationsData = (registrationRows ?? []) as RegistrationRow[];
  const resultSetsData = (resultSetRows ?? []) as ResultSetRow[];
  const groupsData = (groupRows ?? []) as GroupRow[];

  // Lookup maps.
  const categoryMap = new Map(
    categoriesData.map((item) => [item.id, item.name])
  );

  const teamMap = new Map(
    teamsData.map((item) => [item.id, item.name])
  );

  const groupMap = new Map(
    groupsData.map((item) => [item.id, item])
  );

  // Public competitions in their original display order.
  const competitions = competitionsData.map((item) => ({
    id: item.id,
    name: item.name,
    competition_type: item.competition_type ?? "INDIVIDUAL",
  }));

  const publicCompetitionIds = new Set(
    competitionsData.map((item) => item.id)
  );

  // Build each participant's registered competition list.
  const registeredCompetitionsByParticipant = new Map<
    string,
    Set<string>
  >();

  function addRegistration(
    participantId: string,
    competitionId: string
  ) {
    // Only include public competitions.
    if (!publicCompetitionIds.has(competitionId)) {
      return;
    }

    const current =
      registeredCompetitionsByParticipant.get(participantId) ??
      new Set<string>();

    current.add(competitionId);

    registeredCompetitionsByParticipant.set(
      participantId,
      current
    );
  }

  // Individual competition registrations.
  for (const registration of registrationsData) {
    addRegistration(
      registration.participant_id,
      registration.competition_id
    );
  }

  // Fetch published result entries and group members separately.
  // One failed query will not discard the other query's data.
  let resultEntries: ResultEntryRow[] = [];
  let groupMembers: GroupMemberRow[] = [];

  let entriesError: unknown = null;
  let membersError: unknown = null;

  const resultSetIds = resultSetsData.map((item) => item.id);
  const groupIds = groupsData.map((item) => item.id);

  if (resultSetIds.length > 0) {
    const { data, error } = await supabase
      .from("result_entries")
      .select(
        "id, result_set_id, participant_id, group_id, position, grade, points"
      )
      .in("result_set_id", resultSetIds);

    if (error) {
      entriesError = error;
    } else {
      resultEntries = (data ?? []) as ResultEntryRow[];
    }
  }

  if (groupIds.length > 0) {
    const { data, error } = await supabase
      .from("competition_group_members")
      .select("group_id, participant_id")
      .in("group_id", groupIds);

    if (error) {
      membersError = error;
    } else {
      groupMembers = (data ?? []) as GroupMemberRow[];
    }
  }

  // Build group membership lookup.
  const membersByGroup = new Map<string, string[]>();

  for (const member of groupMembers) {
    const current =
      membersByGroup.get(member.group_id) ?? [];

    current.push(member.participant_id);

    membersByGroup.set(member.group_id, current);

    // Group members are registered for their group's competition.
    const group = groupMap.get(member.group_id);

    if (group) {
      addRegistration(
        member.participant_id,
        group.competition_id
      );
    }
  }

  // Build participant objects with their registered competition IDs.
  const participants = participantsData.map((item) => {
    const registeredIds =
      registeredCompetitionsByParticipant.get(item.id) ??
      new Set<string>();

    return {
      id: item.id,
      full_name: item.full_name ?? "",
      tag_number: item.tag_number ?? "",
      category_name:
        categoryMap.get(item.category_id ?? "") ?? "",
      team_name:
        teamMap.get(item.team_id ?? "") ?? "",
      registered_competition_ids: [...registeredIds],
    };
  });

  const categories = [
    ...new Set(categoriesData.map((item) => item.name)),
  ];

  const teams = [
    ...new Set(teamsData.map((item) => item.name)),
  ];

  // Map published result sets to their competitions.
  const resultSetCompetitionMap = new Map(
    resultSetsData.map((item) => [
      item.id,
      item.competition_id,
    ])
  );

  // Build public results.
  const publicResults: PublicResult[] = [];

  for (const entry of resultEntries) {
    const competitionId = resultSetCompetitionMap.get(
      entry.result_set_id
    );

    // Ignore results belonging to non-public competitions.
    if (
      !competitionId ||
      !publicCompetitionIds.has(competitionId)
    ) {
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

      continue;
    }

    // Group result: display it for every member of that group.
    if (entry.group_id) {
      const group = groupMap.get(entry.group_id);

      // Ensure the group belongs to this competition.
      if (!group || group.competition_id !== competitionId) {
        continue;
      }

      const memberIds =
        membersByGroup.get(entry.group_id) ?? [];

      for (const participantId of memberIds) {
        publicResults.push({
          competition_id: competitionId,
          participant_id: participantId,
          position: entry.position,
          grade: entry.grade,
          points: entry.points,
          group_name: group.group_name || "Group",
        });
      }
    }
  }

  // Main page errors.
  const hasParticipantError = Boolean(
    participantError ||
      categoryError ||
      teamError ||
      competitionError
  );

  // Errors affecting registration or published results.
  const hasResultsError = Boolean(
    registrationError ||
      resultSetError ||
      groupError ||
      entriesError ||
      membersError
  );

  return (
    <ParticipantsPublicClient
      participants={participants}
      categories={categories}
      teams={teams}
      competitions={competitions}
      results={publicResults}
      error={hasParticipantError}
      resultsError={hasResultsError}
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
