
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "../../../../utils/supabase-server";
import DailyQuizClient from "./DailyQuizClient";

async function DailyQuizData() {
  await connection();

  const supabase = await createClient();

  // Verify the current session.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/admin/login");
  }

  // Verify that the logged-in user is an administrator.
  const { data: admin, error: adminError } = await supabase
    .from("admin_profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    redirect("/admin/login");
  }

  // Load quiz information and private answer keys.
  const [
    { data: quizzes, error: quizError },
    { data: answers, error: answerError },
  ] = await Promise.all([
    supabase
      .from("daily_quizzes")
      .select("id, quiz_date, question, options, status, created_at")
      .order("quiz_date", { ascending: false }),

    supabase
      .from("daily_quiz_answers")
      .select("quiz_id, correct_option"),
  ]);

  const answerMap = new Map(
    (answers ?? []).map((answer) => [
      answer.quiz_id,
      answer.correct_option,
    ])
  );

  const quizList = (quizzes ?? []).map((quiz) => ({
    id: quiz.id,
    quiz_date: quiz.quiz_date,
    question: quiz.question,
    options: Array.isArray(quiz.options) ? quiz.options : [],
    status: quiz.status,
    correct_option: answerMap.get(quiz.id) ?? 0,
  }));

  return (
    <DailyQuizClient
      quizzes={quizList}
      error={!!quizError || !!answerError}
    />
  );
}

export default function DailyQuizPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0b0b0b] p-8 text-white">
          Loading Daily Quiz...
        </div>
      }
    >
      <DailyQuizData />
    </Suspense>
  );
}
