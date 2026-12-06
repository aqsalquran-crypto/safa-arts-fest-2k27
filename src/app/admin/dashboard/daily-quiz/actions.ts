
"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "../../../../utils/supabase-server";

type ActionResult = {
  success: boolean;
  message: string;
};

type ActivationCodeResult = ActionResult & {
  activationCode?: string;
  tagNumber?: string;
};

type QuizStream = "CONTINUING" | "FRESH";

type SaveQuizInput = {
  id?: string;
  quiz_date: string;
  question: string;
  options: string[];
  correct_option: number;
  status: "DRAFT" | "PUBLISHED";
  stream: QuizStream;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ACTIVATION_CODE_REGEX = /^[A-F0-9]{12}$/;

async function getAdminClient() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      supabase: null,
      error: "Please log in again.",
    };
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    return {
      supabase: null,
      error: "Admin access denied.",
    };
  }

  return {
    supabase,
    error: null,
  };
}

function refreshQuizPages() {
  revalidatePath("/admin/dashboard/daily-quiz");
  revalidatePath("/daily-quiz");
  revalidatePath("/daily-quiz/leaderboard");
}

/**
 * Creates or publishes a daily quiz in the selected stream.
 * Existing quiz stream cannot be changed while editing.
 */
export async function saveDailyQuiz(
  input: SaveQuizInput
): Promise<ActionResult> {
  try {
    if (!input || typeof input !== "object") {
      return {
        success: false,
        message: "Invalid quiz information.",
      };
    }

    const { supabase, error: authMessage } = await getAdminClient();

    if (!supabase) {
      return {
        success: false,
        message: authMessage ?? "Admin access denied.",
      };
    }

    const quizDate = String(input.quiz_date ?? "").trim();
    const question = String(input.question ?? "").trim();

    const options = Array.isArray(input.options)
      ? input.options.map((option) => String(option).trim())
      : [];

    const correctOption = Number(input.correct_option);
    const status = input.status;
    const stream = input.stream;

    if (stream !== "CONTINUING" && stream !== "FRESH") {
      return {
        success: false,
        message: "Please select a valid quiz stream.",
      };
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(quizDate)) {
      return {
        success: false,
        message: "Please select a valid quiz date.",
      };
    }

    const parsedDate = new Date(`${quizDate}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== quizDate
    ) {
      return {
        success: false,
        message: "Invalid quiz date.",
      };
    }

    if (!question) {
      return {
        success: false,
        message: "Please enter the question.",
      };
    }

    if (question.length > 10000) {
      return {
        success: false,
        message: "The question is too long.",
      };
    }

    if (
      options.length < 2 ||
      options.length > 6 ||
      options.some((option) => !option)
    ) {
      return {
        success: false,
        message: "Add between 2 and 6 non-empty options.",
      };
    }

    if (options.some((option) => option.length > 2000)) {
      return {
        success: false,
        message: "One or more options are too long.",
      };
    }

    if (
      !Number.isInteger(correctOption) ||
      correctOption < 0 ||
      correctOption >= options.length
    ) {
      return {
        success: false,
        message: "Please select the correct answer.",
      };
    }

    if (status !== "DRAFT" && status !== "PUBLISHED") {
      return {
        success: false,
        message: "Invalid quiz status.",
      };
    }

    if (input.id && !UUID_REGEX.test(input.id)) {
      return {
        success: false,
        message: "Invalid quiz ID.",
      };
    }

    // EDIT EXISTING QUIZ
    if (input.id) {
      const { data: existingQuiz, error: existingError } =
        await supabase
          .from("daily_quizzes")
          .select("id, status, stream")
          .eq("id", input.id)
          .maybeSingle();

      if (existingError || !existingQuiz) {
        return {
          success: false,
          message: "Quiz not found.",
        };
      }

      if (existingQuiz.status === "CLOSED") {
        return {
          success: false,
          message: "A closed quiz cannot be edited.",
        };
      }

      // Never allow an existing quiz to move to another stream.
      if (existingQuiz.stream !== stream) {
        return {
          success: false,
          message: "The quiz stream cannot be changed.",
        };
      }

      const { error: updateError } = await supabase
        .from("daily_quizzes")
        .update({
          quiz_date: quizDate,
          question,
          options,
          status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", input.id);

      if (updateError) {
        console.error("Update Daily Quiz error:", updateError);

        return {
          success: false,
          message: "Could not update the quiz.",
        };
      }

      const { error: answerError } = await supabase
        .from("daily_quiz_answers")
        .upsert(
          {
            quiz_id: input.id,
            correct_option: correctOption,
          },
          { onConflict: "quiz_id" }
        );

      if (answerError) {
        console.error("Update quiz answer error:", answerError);

        return {
          success: false,
          message:
            "Quiz details were updated, but the correct answer could not be saved.",
        };
      }

      refreshQuizPages();

      return {
        success: true,
        message: "Daily Quiz updated successfully!",
      };
    }

    // CREATE NEW QUIZ AS DRAFT
    const { data: newQuiz, error: insertError } = await supabase
      .from("daily_quizzes")
      .insert({
        quiz_date: quizDate,
        question,
        options,
        stream,
        status: "DRAFT",
      })
      .select("id")
      .single();

    if (insertError || !newQuiz) {
      console.error("Create Daily Quiz error:", insertError);

      return {
        success: false,
        message:
          insertError?.code === "23505"
            ? "A quiz already exists for this date and stream."
            : "Could not create the quiz.",
      };
    }

    // Save correct answer privately before publishing.
    const { error: answerError } = await supabase
      .from("daily_quiz_answers")
      .insert({
        quiz_id: newQuiz.id,
        correct_option: correctOption,
      });

    if (answerError) {
      console.error("Save quiz answer error:", answerError);

      await supabase
        .from("daily_quizzes")
        .delete()
        .eq("id", newQuiz.id);

      return {
        success: false,
        message:
          "Could not save the correct answer. The quiz was not created.",
      };
    }

    // Publish only after the answer key has been saved.
    if (status === "PUBLISHED") {
      const { error: publishError } = await supabase
        .from("daily_quizzes")
        .update({ status: "PUBLISHED" })
        .eq("id", newQuiz.id);

      if (publishError) {
        console.error("Publish Daily Quiz error:", publishError);

        return {
          success: false,
          message:
            "The quiz was saved as a draft, but publishing failed.",
        };
      }
    }

    refreshQuizPages();

    return {
      success: true,
      message:
        status === "PUBLISHED"
          ? "Daily Quiz created and published!"
          : "Daily Quiz saved as draft!",
    };
  } catch (error) {
    console.error("Save Daily Quiz error:", error);

    return {
      success: false,
      message: "An unexpected error occurred while saving the quiz.",
    };
  }
}

/**
 * Closes a published quiz.
 */
export async function closeDailyQuiz(
  quizId: string
): Promise<ActionResult> {
  try {
    if (typeof quizId !== "string" || !UUID_REGEX.test(quizId)) {
      return {
        success: false,
        message: "Invalid quiz ID.",
      };
    }

    const { supabase, error: authMessage } = await getAdminClient();

    if (!supabase) {
      return {
        success: false,
        message: authMessage ?? "Admin access denied.",
      };
    }

    const { data: quiz, error: quizError } = await supabase
      .from("daily_quizzes")
      .select("id, status")
      .eq("id", quizId)
      .maybeSingle();

    if (quizError || !quiz) {
      return {
        success: false,
        message: "Quiz not found.",
      };
    }

    if (quiz.status === "CLOSED") {
      return {
        success: false,
        message: "This quiz is already closed.",
      };
    }

    if (quiz.status !== "PUBLISHED") {
      return {
        success: false,
        message: "Only a published quiz can be closed.",
      };
    }

    const { data: closedQuiz, error: closeError } = await supabase
      .from("daily_quizzes")
      .update({
        status: "CLOSED",
        updated_at: new Date().toISOString(),
      })
      .eq("id", quizId)
      .eq("status", "PUBLISHED")
      .select("id")
      .maybeSingle();

    if (closeError || !closedQuiz) {
      console.error("Close Daily Quiz error:", closeError);

      return {
        success: false,
        message: "Quiz could not be closed. Please try again.",
      };
    }

    refreshQuizPages();

    return {
      success: true,
      message:
        "Quiz closed successfully. The answer and leaderboard can now be published.",
    };
  } catch (error) {
    console.error("Close Daily Quiz error:", error);

    return {
      success: false,
      message: "An unexpected error occurred while closing the quiz.",
    };
  }
}

/**
 * Generates a one-time activation code for a participant.
 */
export async function generateDailyQuizActivationCode(
  tagNumber: string
): Promise<ActivationCodeResult> {
  try {
    const tag = String(tagNumber ?? "").trim();

    if (!tag) {
      return {
        success: false,
        message: "Please enter the participant's Tag Number.",
      };
    }

    if (tag.length > 100) {
      return {
        success: false,
        message: "The Tag Number is invalid.",
      };
    }

    const { supabase, error: authMessage } = await getAdminClient();

    if (!supabase) {
      return {
        success: false,
        message: authMessage ?? "Admin access denied.",
      };
    }

    const { data, error } = await supabase.rpc(
      "admin_generate_daily_quiz_activation_code",
      {
        p_tag_number: tag,
      }
    );

    if (error) {
      console.error("Activation code RPC error:", error);

      return {
        success: false,
        message: "Could not generate the activation code. Please try again.",
      };
    }

    const result = data as
      | {
          success?: boolean;
          message?: string;
          activation_code?: string;
          tag_number?: string;
        }
      | null;

    if (!result || result.success !== true) {
      return {
        success: false,
        message:
          result?.message ?? "Activation code generation failed.",
      };
    }

    const activationCode = String(result.activation_code ?? "").trim();
    const returnedTag = String(result.tag_number ?? "").trim();

    if (
      !ACTIVATION_CODE_REGEX.test(activationCode) ||
      !returnedTag
    ) {
      console.error(
        "Activation code RPC returned an unexpected response."
      );

      return {
        success: false,
        message:
          "The server returned an invalid activation code response.",
      };
    }

    return {
      success: true,
      message:
        "Activation code generated. Share it privately with the participant.",
      activationCode,
      tagNumber: returnedTag,
    };
  } catch (error) {
    console.error("Generate activation code error:", error);

    return {
      success: false,
      message:
        "An unexpected error occurred while generating the activation code.",
    };
  }
}
