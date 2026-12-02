
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "../../utils/supabase-server";
import CompetitionsPublicClient from "./CompetitionsPublicClient";

type CompetitionRow = {
  id: string;
  name: string;
  competition_category: string | null;
  competition_section: string | null;
  competition_type: string | null;
  is_public: boolean | null;
};

type Category = {
  id: string;
  name: string;
};

type CompetitionCategoryLink = {
  competition_id: string;
  category_id: string;
};

async function CompetitionsData() {
  await connection();

  const supabase = await createClient();

  const [
    { data: competitionRows, error: competitionError },
    { data: categoryLinks, error: categoryError },
    { data: categoryRows, error: categoryRowsError },
  ] = await Promise.all([
    supabase
      .from("competitions")
      .select(
        "id, name, competition_category, competition_section, competition_type, is_public"
      )
      .eq("is_public", true)
      .order("created_at", { ascending: true }),

    supabase
      .from("competition_categories")
      .select("competition_id, category_id"),

    supabase
      .from("categories")
      .select("id, name")
      .order("name", { ascending: true }),
  ]);

  if (competitionError || categoryError || categoryRowsError) {
    console.error("Public competitions loading error:", {
      competitionError,
      categoryError,
      categoryRowsError,
    });

    return <CompetitionsPublicClient competitions={[]} error />;
  }

  const categories = (categoryRows ?? []) as Category[];
  const competitionsData = (competitionRows ?? []) as CompetitionRow[];
  const links = (categoryLinks ?? []) as CompetitionCategoryLink[];

  const categoryMap = new Map(
    categories.map((category) => [category.id, category.name])
  );

  const linksMap = new Map<string, string[]>();

  links.forEach((link) => {
    const categoryName = categoryMap.get(link.category_id);

    if (!categoryName) return;

    const existing = linksMap.get(link.competition_id) ?? [];

    if (!existing.includes(categoryName)) {
      existing.push(categoryName);
    }

    linksMap.set(link.competition_id, existing);
  });

  // SPORTS competitions are included along with STAGE and OFF_STAGE.
  const competitions = competitionsData.map((item) => ({
    id: item.id,
    name: item.name,
    competition_category: item.competition_category ?? "",
    competition_section: item.competition_section ?? "",
    competition_type: item.competition_type ?? "",
    eligible_categories: linksMap.get(item.id) ?? [],
  }));

  return <CompetitionsPublicClient competitions={competitions} />;
}

function CompetitionsLoading() {
  return (
    <div
      className="flex min-h-screen items-center justify-center px-5"
      style={{
        backgroundColor: "var(--background)",
        color: "var(--muted)",
      }}
    >
      <div className="flex items-center gap-3">
        <span
          className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
        <p className="text-sm font-medium">Loading competitions...</p>
      </div>
    </div>
  );
}

export default function CompetitionsPage() {
  return (
    <Suspense fallback={<CompetitionsLoading />}>
      <CompetitionsData />
    </Suspense>
  );
}
