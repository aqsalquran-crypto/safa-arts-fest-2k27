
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

async function ParticipantsData() {
  await connection();

  const supabase = await createClient();

  const [
    { data: participantRows, error: participantError },
    { data: categoryRows, error: categoryError },
    { data: teamRows, error: teamError },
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
  ]);

  const categoriesData = (categoryRows ?? []) as Category[];
  const teamsData = (teamRows ?? []) as Team[];
  const participantsData = (participantRows ?? []) as ParticipantRow[];

  const categoryMap = new Map<string, string>(
    categoriesData.map((item) => [item.id, item.name])
  );

  const teamMap = new Map<string, string>(
    teamsData.map((item) => [item.id, item.name])
  );

  const participants = participantsData.map((item) => ({
    id: item.id,
    full_name: item.full_name ?? "",
    tag_number: item.tag_number ?? "",
    category_name: categoryMap.get(item.category_id ?? "") ?? "",
    team_name: teamMap.get(item.team_id ?? "") ?? "",
  }));

  const categories = [
    ...new Set(categoriesData.map((item) => item.name)),
  ];

  const teams = [
    ...new Set(teamsData.map((item) => item.name)),
  ];

  return (
    <ParticipantsPublicClient
      participants={participants}
      categories={categories}
      teams={teams}
      error={
        !!participantError ||
        !!categoryError ||
        !!teamError
      }
    />
  );
}

function ParticipantsLoading() {
  return (
    <main
      className="flex min-h-screen items-center justify-center px-5"
      style={{
        backgroundColor: "var(--background)",
        color: "var(--foreground)",
      }}
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <div
          className="h-10 w-10 animate-spin rounded-full border-4 border-transparent"
          style={{
            borderTopColor: "var(--primary)",
            borderRightColor: "var(--primary)",
          }}
        />

        <p
          className="text-sm font-medium tracking-wide"
          style={{ color: "var(--muted)" }}
        >
          Loading participants...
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

export default function ParticipantsPage() {
  return (
    <Suspense fallback={<ParticipantsLoading />}>
      <ParticipantsData />
    </Suspense>
  );
}
