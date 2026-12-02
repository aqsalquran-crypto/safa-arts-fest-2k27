
"use server";

import { createClient } from "../../utils/supabase-server";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type QuizStatus = {
  success: boolean;
  message?: string;
  has_submitted?: boolean;
  status?: string;
  selected_option?: number;
  is_correct?: boolean;
  points?: number;
  correct_option?: number;
  started_at?: string;
  expires_at?: string;
  remaining_seconds?: number;
  expired?: boolean;
};

type LeaderboardEntry = {
  full_name: string;
  tag_number: string;
  points: number;
};

type ActionResult<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

type RpcResult = {
  success?: boolean;
  message?: string;
  points?: number | string;
};

type SubmitResult = {
  points: number;
};

type ActivationResult = {
  success?: boolean;
  message?: string;
};

/* -------------------------------------------------------------------------- */
/* Validation                                                                 */
/* -------------------------------------------------------------------------- */

const PIN_REGEX = /^\d{6}$/;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function normalizeTagNumber(tagNumber: string): string {
  return tagNumber.trim();
}

function isValidPin(pin: string): boolean {
  return PIN_REGEX.test(pin);
}

function isValidQuizId(quizId: string): boolean {
  return UUID_REGEX.test(quizId);
}

function isValidOption(selectedOption: number): boolean {
  return (
    Number.isInteger(selectedOption) &&
    selectedOption >= 0
  );
}

/* -------------------------------------------------------------------------- */
/* Error Logging                                                              */
/* -------------------------------------------------------------------------- */

function logRpcError(
  action: string,
  error: {
    message: string;
    code?: string;
    details?: string;
    hint?: string;
  }
): void {
  console.error(`[${action}] RPC error`, {
    message: error.message,
    code: error.code ?? null,
    details: error.details ?? null,
    hint: error.hint ?? null,
  });
}

function logUnexpectedError(
  action: string,
  error: unknown
): void {
  if (error instanceof Error) {
    console.error(`[${action}] Unexpected error`, {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
    return;
  }

  console.error(`[${action}] Unexpected non-Error value`, error);
}

/* -------------------------------------------------------------------------- */
/* Activate Student PIN                                                       */
/* -------------------------------------------------------------------------- */

export async function activateDailyQuizPin(
  tagNumber: string,
  activationCode: string,
  pin: string
): Promise<ActionResult<null>> {
  const tag = normalizeTagNumber(tagNumber);
  const code = activationCode.trim().toUpperCase();

  if (!tag || !code || !isValidPin(pin)) {
    return {
      success: false,
      message:
        "Enter your Tag Number, Activation Code and a valid 6-digit PIN.",
    };
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "activate_daily_quiz_pin",
      {
        p_tag_number: tag,
        p_activation_code: code,
        p_pin: pin,
      }
    );

    if (error) {
      logRpcError("PIN_ACTIVATION", error);

      return {
        success: false,
        message: "Unable to activate your PIN. Please try again.",
      };
    }

    const result = data as ActivationResult | null;

    if (!result || result.success !== true) {
      return {
        success: false,
        message: result?.message || "PIN activation failed.",
      };
    }

    return {
      success: true,
      message:
        result.message ||
        "Your PIN has been activated successfully.",
      data: null,
    };
  } catch (error) {
    logUnexpectedError("PIN_ACTIVATION", error);

    return {
      success: false,
      message: "An unexpected error occurred during PIN activation.",
    };
  }
}

/* -------------------------------------------------------------------------- */
/* Check Quiz Status and Retrieve Server Timer                                */
/* -------------------------------------------------------------------------- */

export async function checkDailyQuizStatus(
  tagNumber: string,
  pin: string,
  quizId: string
): Promise<ActionResult<QuizStatus>> {
  const tag = normalizeTagNumber(tagNumber);

  if (!tag || !isValidPin(pin) || !isValidQuizId(quizId)) {
    return {
      success: false,
      message: "Enter your Tag Number and valid 6-digit PIN.",
    };
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_daily_quiz_status",
      {
        p_tag_number: tag,
        p_pin: pin,
        p_quiz_id: quizId,
      }
    );

    if (error) {
      logRpcError("QUIZ_STATUS", error);

      return {
        success: false,
        message: "Unable to check your quiz status.",
      };
    }

    const result = data as QuizStatus | null;

    if (!result || result.success !== true) {
      return {
        success: false,
        message:
          result?.message || "Unable to verify your details.",
      };
    }

    if (
      result.status === "PUBLISHED" &&
      !result.has_submitted
    ) {
      if (
        typeof result.remaining_seconds !== "number" ||
        !Number.isFinite(result.remaining_seconds)
      ) {
        console.error(
          "[QUIZ_STATUS] Invalid remaining_seconds returned by RPC."
        );

        return {
          success: false,
          message: "Unable to load the quiz timer. Please try again.",
        };
      }

      result.remaining_seconds = Math.max(
        0,
        Math.min(30, Math.floor(result.remaining_seconds))
      );

      result.expired =
        result.expired === true ||
        result.remaining_seconds <= 0;
    }

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    logUnexpectedError("QUIZ_STATUS", error);

    return {
      success: false,
      message: "An unexpected error occurred while checking the quiz.",
    };
  }
}

/* -------------------------------------------------------------------------- */
/* Submit Quiz Answer                                                         */
/* -------------------------------------------------------------------------- */

export async function submitDailyQuizAnswer(
  tagNumber: string,
  pin: string,
  quizId: string,
  selectedOption: number
): Promise<ActionResult<SubmitResult>> {
  const tag = normalizeTagNumber(tagNumber);

  if (
    !tag ||
    !isValidPin(pin) ||
    !isValidQuizId(quizId) ||
    !isValidOption(selectedOption)
  ) {
    return {
      success: false,
      message: "Invalid submission. Check your details and try again.",
    };
  }

  try {
    const supabase = await createClient();

    console.log("[QUIZ_SUBMISSION] Request received", {
      quizId,
      selectedOption,
    });

    const { data, error } = await supabase.rpc(
      "submit_daily_quiz",
      {
        p_tag_number: tag,
        p_pin: pin,
        p_quiz_id: quizId,
        p_selected_option: selectedOption,
      }
    );

    if (error) {
      logRpcError("QUIZ_SUBMISSION", error);

      return {
        success: false,
        message: "Unable to submit your answer. Please try again.",
      };
    }

    const result = data as RpcResult | null;

    if (!result || result.success !== true) {
      console.error("[QUIZ_SUBMISSION] RPC returned unsuccessful result", {
        message: result?.message ?? null,
      });

      return {
        success: false,
        message: result?.message || "Submission failed.",
      };
    }

    const points = Number(result.points);

    if (!Number.isFinite(points) || points < 0) {
      console.error("[QUIZ_SUBMISSION] Invalid points returned by RPC", {
        points: result.points ?? null,
      });

      return {
        success: false,
        message: "The server returned an invalid score. Please contact the administrator.",
      };
    }

    console.log("[QUIZ_SUBMISSION] Successful response", {
      quizId,
      points,
    });

    return {
      success: true,
      message:
        result.message || "Answer submitted successfully.",
      data: {
        points,
      },
    };
  } catch (error) {
    logUnexpectedError("QUIZ_SUBMISSION", error);

    return {
      success: false,
      message: "An unexpected error occurred during submission.",
    };
  }
}

/* -------------------------------------------------------------------------- */
/* Daily Quiz Leaderboard                                                     */
/* -------------------------------------------------------------------------- */

export async function getDailyQuizLeaderboard(
  quizId: string
): Promise<ActionResult<LeaderboardEntry[]>> {
  if (!isValidQuizId(quizId)) {
    return {
      success: false,
      message: "Invalid quiz.",
    };
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_daily_quiz_leaderboard",
      {
        p_quiz_id: quizId,
      }
    );

    if (error) {
      logRpcError("QUIZ_LEADERBOARD", error);

      return {
        success: false,
        message: "Unable to load leaderboard.",
      };
    }

    if (data !== null && !Array.isArray(data)) {
      console.error(
        "[QUIZ_LEADERBOARD] RPC returned an invalid response."
      );

      return {
        success: false,
        message: "Invalid leaderboard response.",
      };
    }

    return {
      success: true,
      data: (data ?? []) as LeaderboardEntry[],
    };
  } catch (error) {
    logUnexpectedError("QUIZ_LEADERBOARD", error);

    return {
      success: false,
      message: "An unexpected error occurred while loading leaderboard.",
    };
  }
}

/* -------------------------------------------------------------------------- */
/* Correct Answer - Available After Quiz Closure                              */
/* -------------------------------------------------------------------------- */

export async function getClosedCorrectOption(
  quizId: string
): Promise<ActionResult<number | null>> {
  if (!isValidQuizId(quizId)) {
    return {
      success: false,
      message: "Invalid quiz.",
    };
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_daily_quiz_correct_option",
      {
        p_quiz_id: quizId,
      }
    );

    if (error) {
      logRpcError("QUIZ_CORRECT_OPTION", error);

      return {
        success: false,
        message: "Unable to load the correct answer.",
      };
    }

    if (data === null) {
      return {
        success: true,
        data: null,
      };
    }

    const correctOption = Number(data);

    if (
      !Number.isInteger(correctOption) ||
      correctOption < 0
    ) {
      console.error(
        "[QUIZ_CORRECT_OPTION] Invalid correct option returned by RPC."
      );

      return {
        success: false,
        message: "Invalid correct answer response.",
      };
    }

    return {
      success: true,
      data: correctOption,
    };
  } catch (error) {
    logUnexpectedError("QUIZ_CORRECT_OPTION", error);

    return {
      success: false,
      message: "An unexpected error occurred while loading the answer.",
    };
  }
}
