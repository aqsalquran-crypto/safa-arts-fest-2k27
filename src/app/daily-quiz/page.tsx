
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "../../utils/supabase-server";
import DailyQuizClient from "./DailyQuizClient";

export const instant = false;

type QuizStream = "CONTINUING" | "FRESH";

type Quiz = {
  id: string;
  quiz_date: string;
  question: string;
  options: string[];
  status: "PUBLISHED" | "CLOSED";
  stream: QuizStream;
};

type QuizMap = Record<QuizStream, Quiz | null>;

function getIndiaDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

function emptyQuizMap(): QuizMap {
  return {
    CONTINUING: null,
    FRESH: null,
  };
}

async function DailyQuizData() {
  await connection();

  const supabase = await createClient();
  const today = getIndiaDate();

  const [
    { data: todayRows, error: todayError },
    { data: closedRows, error: closedError },
  ] = await Promise.all([
    supabase
      .from("daily_quizzes")
      .select("id, quiz_date, question, options, status, stream")
      .eq("quiz_date", today)
      .in("status", ["PUBLISHED", "CLOSED"]),

    supabase
      .from("daily_quizzes")
      .select("id, quiz_date, question, options, status, stream")
      .lte("quiz_date", today)
      .eq("status", "CLOSED")
      .order("quiz_date", { ascending: false }),
  ]);

  function formatQuiz(row: {
    id: string;
    quiz_date: string;
    question: string;
    options: string[] | null;
    status: string;
    stream: string;
  }): Quiz | null {
    if (
      row.stream !== "CONTINUING" &&
      row.stream !== "FRESH"
    ) {
      return null;
    }

    if (row.status !== "PUBLISHED" && row.status !== "CLOSED") {
      return null;
    }

    return {
      id: row.id,
      quiz_date: row.quiz_date,
      question: row.question,
      options: Array.isArray(row.options) ? row.options : [],
      status: row.status,
      stream: row.stream,
    };
  }

  const quizzes = emptyQuizMap();
  const previousClosedQuizzes = emptyQuizMap();

  for (const row of todayRows ?? []) {
    const formatted = formatQuiz(row);
    if (!formatted) continue;

    // A stream has at most one quiz per date.
    quizzes[formatted.stream] = formatted;
  }

  // Rows are already ordered newest first. Keep the newest closed quiz
  // independently for each stream.
  for (const row of closedRows ?? []) {
    const formatted = formatQuiz(row);
    if (!formatted) continue;

    if (!previousClosedQuizzes[formatted.stream]) {
      previousClosedQuizzes[formatted.stream] = formatted;
    }
  }

  return (
    <DailyQuizClient
      quizzes={quizzes}
      previousClosedQuizzes={previousClosedQuizzes}
      error={!!todayError || !!closedError}
    />
  );
}

export default function DailyQuizPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          <p>Loading Daily Quiz...</p>
        </main>
      }
    >
      <DailyQuizData />
    </Suspense>
  );
}
