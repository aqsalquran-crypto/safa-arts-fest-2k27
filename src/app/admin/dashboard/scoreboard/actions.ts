"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "../../../../utils/supabase-server";

const ADMIN_PATH = "/admin/dashboard/scoreboard";

const VALID_CATEGORIES = [
  "BIDAYA",
  "THANAVIYYA",
  "ALIYA",
  "KULLIYYA",
];

type TeamName = "FASAHA" | "BALAGHA";

async function verifyAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { supabase: null, error: "Please log in as admin." };
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    return { supabase: null, error: "Admin access required." };
  }

  return { supabase, error: null };
}

export async function saveFestScore(
  category: string,
  competitionId: string,
  fasahaPoints: number,
  balaghaPoints: number
) {
  try {
    const { supabase, error } = await verifyAdmin();

    if (!supabase) {
      return { success: false, message: error };
    }

    if (!VALID_CATEGORIES.includes(category)) {
      return { success: false, message: "Invalid category." };
    }

    if (!competitionId) {
      return { success: false, message: "Select a competition." };
    }

    if (
      !Number.isSafeInteger(fasahaPoints) ||
      !Number.isSafeInteger(balaghaPoints) ||
      fasahaPoints < 0 ||
      balaghaPoints < 0
    ) {
      return {
        success: false,
        message: "Points must be non-negative whole numbers.",
      };
    }

    const { data: categoryRows, error: categoryError } =
      await supabase
        .from("categories")
        .select("id, name");

    if (categoryError) {
      return {
        success: false,
        message: "Could not verify category.",
      };
    }

    const normalize = (value: string) =>
      value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^A-Z]/gi, "")
        .toUpperCase();

    const categoryRow = (categoryRows ?? []).find(
      (item) => normalize(item.name) === category
    );

    if (!categoryRow) {
      return {
        success: false,
        message: `Category ${category} was not found in your categories table.`,
      };
    }

    const { data: eligible, error: eligibilityError } =
      await supabase
        .from("competition_categories")
        .select("competition_id")
        .eq("competition_id", competitionId)
        .eq("category_id", categoryRow.id)
        .maybeSingle();

    if (eligibilityError || !eligible) {
      return {
        success: false,
        message: "This competition is not assigned to this category.",
      };
    }

    const { error: saveError } = await supabase
      .from("fest_scores")
      .upsert(
        {
          category,
          competition_id: competitionId,
          fasaha_points: fasahaPoints,
          balagha_points: balaghaPoints,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "category,competition_id",
        }
      );

    if (saveError) {
      console.error("Save score error:", saveError);

      return {
        success: false,
        message: "Could not save score: " + saveError.message,
      };
    }

    revalidatePath(ADMIN_PATH);
    revalidatePath("/leaderboard");

    return {
      success: true,
      message: "Score saved successfully.",
    };
  } catch (error) {
    console.error("Unexpected score error:", error);

    return {
      success: false,
      message: "Unexpected error while saving score.",
    };
  }
}

export async function deleteFestScore(scoreId: string) {
  try {
    const { supabase, error } = await verifyAdmin();

    if (!supabase) {
      return { success: false, message: error };
    }

    if (!scoreId) {
      return { success: false, message: "Invalid score ID." };
    }

    const { data, error: deleteError } = await supabase
      .from("fest_scores")
      .delete()
      .eq("id", scoreId)
      .select("id")
      .maybeSingle();

    if (deleteError) {
      return {
        success: false,
        message: "Could not delete score: " + deleteError.message,
      };
    }

    if (!data) {
      return {
        success: false,
        message: "Score not found or not deleted.",
      };
    }

    revalidatePath(ADMIN_PATH);
    revalidatePath("/leaderboard");

    return {
      success: true,
      message: "Score deleted successfully.",
    };
  } catch (error) {
    console.error("Delete score error:", error);

    return {
      success: false,
      message: "Unexpected error while deleting score.",
    };
  }
}

// ==========================================
// UPDATE SPORTS TEAM POINTS
// ==========================================

export async function updateSportsPoints(
  team: TeamName,
  points: number
) {
  try {
    const { supabase, error } = await verifyAdmin();

    if (!supabase) {
      return { success: false, message: error };
    }

    if (team !== "FASAHA" && team !== "BALAGHA") {
      return {
        success: false,
        message: "Invalid team.",
      };
    }

    if (
      !Number.isSafeInteger(points) ||
      points < 0 ||
      points > 1000000
    ) {
      return {
        success: false,
        message: "Enter a valid non-negative whole number.",
      };
    }

    // Find the existing team row.
    const { data: existing, error: findError } = await supabase
      .from("sports_team_scores")
      .select("id")
      .eq("team", team)
      .maybeSingle();

    if (findError) {
      console.error("Find sports score error:", findError);

      return {
        success: false,
        message:
          "Could not find the team's sports score: " +
          findError.message,
      };
    }

    let saveError;

    if (existing) {
      // Update existing row.
      const result = await supabase
        .from("sports_team_scores")
        .update({
          points,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id);

      saveError = result.error;
    } else {
      // Insert row if it does not exist.
      const result = await supabase
        .from("sports_team_scores")
        .insert({
          team,
          points,
          updated_at: new Date().toISOString(),
        });

      saveError = result.error;
    }

    if (saveError) {
      console.error("Sports points save error:", saveError);

      return {
        success: false,
        message: "Could not save sports points: " + saveError.message,
      };
    }

    revalidatePath(ADMIN_PATH);
    revalidatePath("/leaderboard");

    return {
      success: true,
      message: `${team} sports points updated successfully!`,
    };
  } catch (error) {
    console.error("Unexpected sports points error:", error);

    return {
      success: false,
      message: "Unexpected error while updating sports points.",
    };
  }
}