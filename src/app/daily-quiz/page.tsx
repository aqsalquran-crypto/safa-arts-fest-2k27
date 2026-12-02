
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "../../utils/supabase-server";
import DailyQuizClient from "./DailyQuizClient";

export const instant = false;

type Quiz = {
  id: string;
  quiz_date: string;
  question: string;
  options: string[];
  status: "PUBLISHED" | "CLOSED";
};

function getIndiaDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

async function DailyQuizData() {
  await connection();

  const supabase = await createClient();
  const today = getIndiaDate();

  const { data: quiz, error } = await supabase
    .from("daily_quizzes")
    .select("id, quiz_date, question, options, status")
    .eq("quiz_date", today)
    .in("status", ["PUBLISHED", "CLOSED"])
    .maybeSingle();

  const formattedQuiz: Quiz | null = quiz
    ? {
        id: quiz.id,
        quiz_date: quiz.quiz_date,
        question: quiz.question,
        options: Array.isArray(quiz.options) ? quiz.options : [],
        status: quiz.status as "PUBLISHED" | "CLOSED",
      }
    : null;

  return (
    <DailyQuizClient
      quiz={formattedQuiz}
      error={!!error}
    />
  );
}

export default function DailyQuizPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center">
          <p>Loading Daily Quiz...</p>
        </main>
      }
    >
      <DailyQuizData />
    </Suspense>
  );
}
