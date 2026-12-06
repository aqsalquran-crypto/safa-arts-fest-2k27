
"use client";

import { useState, useTransition } from "react";

import {
  closeDailyQuiz,
  generateDailyQuizActivationCode,
  saveDailyQuiz,
} from "./actions";

type QuizStream = "CONTINUING" | "FRESH";

type Quiz = {
  id: string;
  quiz_date: string;
  question: string;
  options: string[];
  status: string;
  correct_option: number;
  stream: QuizStream;
};

type Props = {
  quizzes: Quiz[];
  error: boolean;
};

function getIndiaDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

export default function DailyQuizClient({ quizzes, error }: Props) {
  const [isPending, startTransition] = useTransition();

  // Quiz form state
  const [quizId, setQuizId] = useState("");
  const [quizDate, setQuizDate] = useState(getIndiaDate());
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctOption, setCorrectOption] = useState(0);
  const [stream, setStream] = useState<QuizStream>("CONTINUING");

  // Quiz message state
  const [message, setMessage] = useState("");
  const [messageSuccess, setMessageSuccess] = useState(false);

  // Activation code state
  const [activationTag, setActivationTag] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [activationCodeTag, setActivationCodeTag] = useState("");
  const [activationMessage, setActivationMessage] = useState("");
  const [activationSuccess, setActivationSuccess] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  function resetForm() {
    setQuizId("");
    setQuizDate(getIndiaDate());
    setQuestion("");
    setOptions(["", "", "", ""]);
    setCorrectOption(0);
    setStream("CONTINUING");
    setMessage("");
  }

  function editQuiz(quiz: Quiz) {
    setQuizId(quiz.id);
    setQuizDate(quiz.quiz_date);
    setQuestion(quiz.question);
    setOptions([...quiz.options]);
    setCorrectOption(quiz.correct_option);
    setStream(quiz.stream);
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateOption(index: number, value: string) {
    setOptions((current) =>
      current.map((option, i) => (i === index ? value : option))
    );
  }

  function addOption() {
    if (options.length >= 6) return;

    setOptions((current) => [...current, ""]);
  }

  function removeOption(index: number) {
    if (options.length <= 2) return;

    setOptions((current) =>
      current.filter((_, i) => i !== index)
    );

    setCorrectOption((current) => {
      if (current === index) return 0;
      if (current > index) return current - 1;
      return current;
    });
  }

  function handleSave(status: "DRAFT" | "PUBLISHED") {
    setMessage("");

    startTransition(async () => {
      const result = await saveDailyQuiz({
        id: quizId || undefined,
        quiz_date: quizDate,
        question,
        options,
        correct_option: correctOption,
        status,
        stream,
      });

      setMessage(result.message);
      setMessageSuccess(result.success);

      if (result.success) {
        resetForm();
        window.location.reload();
      }
    });
  }

  function handleClose(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to close this quiz? Students will no longer be able to submit answers."
    );

    if (!confirmed) return;

    setMessage("");

    startTransition(async () => {
      const result = await closeDailyQuiz(id);

      setMessage(result.message);
      setMessageSuccess(result.success);

      if (result.success) {
        window.location.reload();
      }
    });
  }

  function handleGenerateActivationCode() {
    const tag = activationTag.trim();

    if (!tag) {
      setActivationMessage("Please enter the participant's Tag Number.");
      setActivationSuccess(false);
      setActivationCode("");
      return;
    }

    const confirmed = window.confirm(
      "Generate a new activation code for this participant?\n\nThis will invalidate their existing PIN, if they have already created one. They will need to set a new PIN using the new code."
    );

    if (!confirmed) return;

    setActivationMessage("");
    setActivationCode("");
    setActivationCodeTag("");
    setCopyMessage("");

    startTransition(async () => {
      const result = await generateDailyQuizActivationCode(tag);

      setActivationMessage(result.message);
      setActivationSuccess(result.success);

      if (result.success && result.activationCode) {
        setActivationCode(result.activationCode);
        setActivationCodeTag(result.tagNumber ?? tag);
      }
    });
  }

  async function handleCopyActivationCode() {
    if (!activationCode) return;

    try {
      await navigator.clipboard.writeText(activationCode);
      setCopyMessage("Activation code copied.");
    } catch {
      setCopyMessage(
        "Copy failed. Please select and copy the code manually."
      );
    }
  }

  return (
    <main className="min-h-screen bg-[#0b0b0b] px-5 py-10 text-white sm:px-10">
      <div className="mx-auto max-w-5xl">
        {/* HEADER */}
        <header>
          <p className="text-sm font-semibold tracking-[0.3em] text-green-400">
            SAFA ARTS FEST 2K27
          </p>

          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Daily Quiz Management
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Create questions, publish quizzes and manage daily results.
          </p>
        </header>

        {/* GENERAL MESSAGE */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
          >
            Could not load quiz data. Please refresh the page.
          </div>
        )}

        {message && (
          <div
            role="status"
            className={`mt-6 rounded-xl border p-4 text-sm ${
              messageSuccess
                ? "border-green-500/30 bg-green-500/10 text-green-300"
                : "border-red-500/30 bg-red-500/10 text-red-300"
            }`}
          >
            {message}
          </div>
        )}

        {/* ACTIVATION CODE GENERATOR */}
        <section className="mt-10 rounded-2xl border border-blue-500/20 bg-blue-500/[0.04] p-6 sm:p-8">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-blue-400">
              PARTICIPANT ACCESS
            </p>

            <h2 className="mt-2 text-xl font-bold">
              Daily Quiz PIN Activation
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-400">
              Generate a one-time activation code for a registered
              participant. The participant uses this code with their Tag
              Number to create a private six-digit PIN.
            </p>
          </div>

          <div className="mt-6">
            <label
              htmlFor="activation-tag"
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              Participant Tag Number
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="activation-tag"
                type="text"
                value={activationTag}
                onChange={(event) => setActivationTag(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !isPending) {
                    event.preventDefault();
                    handleGenerateActivationCode();
                  }
                }}
                placeholder="Enter Tag Number"
                autoComplete="off"
                maxLength={100}
                className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#151515] px-4 py-3 text-white outline-none transition focus:border-blue-500"
              />

              <button
                type="button"
                onClick={handleGenerateActivationCode}
                disabled={isPending || !activationTag.trim()}
                className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPending ? "Processing..." : "Generate Code"}
              </button>
            </div>

            <p className="mt-3 text-xs leading-5 text-gray-500">
              Generating a new code resets the participant&apos;s existing
              PIN. Only generate a new code when needed.
            </p>
          </div>

          {activationMessage && (
            <div
              role="status"
              className={`mt-5 rounded-lg border p-4 text-sm ${
                activationSuccess
                  ? "border-green-500/30 bg-green-500/10 text-green-300"
                  : "border-red-500/30 bg-red-500/10 text-red-300"
              }`}
            >
              {activationMessage}
            </div>
          )}

          {activationCode && (
            <div className="mt-5 rounded-xl border border-green-500/30 bg-green-500/[0.06] p-5">
              <p className="text-xs font-bold tracking-[0.15em] text-green-400">
                NEW ACTIVATION CODE
              </p>

              <p className="mt-2 text-sm text-gray-400">
                Participant:{" "}
                <span className="font-semibold text-white">
                  {activationCodeTag}
                </span>
              </p>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <code
                  className="min-w-0 flex-1 select-all break-all rounded-lg border border-white/10 bg-black/40 px-4 py-4 text-center text-2xl font-extrabold tracking-[0.18em] text-green-300 sm:text-3xl"
                  aria-label="Generated activation code"
                >
                  {activationCode}
                </code>

                <button
                  type="button"
                  onClick={handleCopyActivationCode}
                  className="rounded-lg border border-green-500/30 px-5 py-3 text-sm font-bold text-green-300 transition hover:bg-green-500/10"
                >
                  Copy Code
                </button>
              </div>

              {copyMessage && (
                <p className="mt-3 text-xs text-green-300" role="status">
                  {copyMessage}
                </p>
              )}

              <div className="mt-4 rounded-lg border border-yellow-500/20 bg-yellow-500/[0.06] p-3">
                <p className="text-xs leading-5 text-yellow-200">
                  Important: Share this code privately with the correct
                  participant. It is a one-time code and cannot be retrieved
                  from the database later. Do not share it publicly.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* CREATE / EDIT QUIZ */}
        <section className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">
              {quizId ? "Edit Daily Quiz" : "Create Daily Quiz"}
            </h2>

            {quizId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-sm text-gray-400 hover:text-white"
              >
                Cancel editing
              </button>
            )}
          </div>

          <div className="mt-6 space-y-6">
            {/* STREAM SELECTOR */}
            <div>
              <label
                htmlFor="quiz-stream"
                className="mb-2 block text-sm font-medium text-gray-300"
              >
                Quiz Stream
              </label>

              <select
                id="quiz-stream"
                value={stream}
                onChange={(event) =>
                  setStream(event.target.value as QuizStream)
                }
                disabled={!!quizId}
                className="w-full rounded-lg border border-white/10 bg-[#151515] px-4 py-3 text-white outline-none focus:border-green-500 disabled:cursor-not-allowed disabled:opacity-70"
              >
                <option value="CONTINUING">
                  CONTINUING — A, TMF, TMB
                </option>
                <option value="FRESH">
                  FRESH — B, T
                </option>
              </select>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                {quizId
                  ? "The stream of an existing quiz cannot be changed."
                  : "Choose which participant group should receive this quiz."}
              </p>
            </div>

            <div>
              <label
                htmlFor="quiz-date"
                className="mb-2 block text-sm font-medium text-gray-300"
              >
                Quiz Date
              </label>

              <input
                id="quiz-date"
                type="date"
                value={quizDate}
                onChange={(event) => setQuizDate(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151515] px-4 py-3 text-white outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label
                htmlFor="quiz-question"
                className="mb-2 block text-sm font-medium text-gray-300"
              >
                Question
              </label>

              <textarea
                id="quiz-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Enter today's question..."
                rows={3}
                className="w-full rounded-lg border border-white/10 bg-[#151515] px-4 py-3 font-[family-name:var(--font-manjari)] font-bold text-white outline-none focus:border-green-500"
              />
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <label className="text-sm font-medium text-gray-300">
                  Answer Options
                </label>

                <span className="text-xs text-gray-500">
                  {options.length}/6 options
                </span>
              </div>

              <div className="space-y-3">
                {options.map((option, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3"
                  >
                    <input
                      type="radio"
                      name="correct-answer"
                      checked={correctOption === index}
                      onChange={() => setCorrectOption(index)}
                      aria-label={`Mark option ${index + 1} as correct`}
                      className="h-4 w-4 accent-green-500"
                    />

                    <input
                      type="text"
                      value={option}
                      onChange={(event) =>
                        updateOption(index, event.target.value)
                      }
                      placeholder={`Option ${index + 1}`}
                      aria-label={`Answer option ${index + 1}`}
                      className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#151515] px-4 py-3 font-[family-name:var(--font-manjari)] text-white outline-none focus:border-green-500"
                    />

                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(index)}
                        className="rounded-lg px-3 py-2 text-red-400 hover:bg-red-500/10"
                        aria-label={`Remove option ${index + 1}`}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <p className="mt-3 text-xs text-gray-500">
                Select the radio button beside the correct answer.
              </p>

              {options.length < 6 && (
                <button
                  type="button"
                  onClick={addOption}
                  className="mt-4 text-sm font-semibold text-green-400 hover:text-green-300"
                >
                  + Add another option
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-3 border-t border-white/10 pt-6">
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleSave("DRAFT")}
                className="rounded-lg border border-white/15 px-5 py-3 text-sm font-semibold text-gray-200 transition hover:bg-white/10 disabled:opacity-50"
              >
                {isPending ? "Saving..." : "Save Draft"}
              </button>

              <button
                type="button"
                disabled={isPending}
                onClick={() => handleSave("PUBLISHED")}
                className="rounded-lg bg-green-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-500 disabled:opacity-50"
              >
                {isPending ? "Saving..." : "Publish Quiz"}
              </button>
            </div>
          </div>
        </section>

        {/* EXISTING QUIZZES */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold">Previous Quizzes</h2>

          <p className="mt-2 text-sm text-gray-400">
            Manage published, draft and closed quizzes from both streams.
          </p>

          {quizzes.length === 0 ? (
            <div className="mt-6 rounded-xl border border-white/10 p-8 text-center text-gray-400">
              No quizzes created yet.
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {quizzes.map((quiz) => (
                <article
                  key={quiz.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-gray-400">
                        {quiz.quiz_date}
                      </p>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          quiz.stream === "FRESH"
                            ? "bg-purple-500/15 text-purple-300"
                            : "bg-blue-500/15 text-blue-300"
                        }`}
                      >
                        {quiz.stream}
                      </span>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        quiz.status === "PUBLISHED"
                          ? "bg-green-500/15 text-green-400"
                          : quiz.status === "CLOSED"
                            ? "bg-red-500/15 text-red-400"
                            : "bg-yellow-500/15 text-yellow-400"
                      }`}
                    >
                      {quiz.status}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-bold font-[family-name:var(--font-manjari)]">
                    {quiz.question}
                  </h3>

                  <div className="mt-4 space-y-2">
                    {quiz.options.map((option, index) => (
                      <div
                        key={index}
                        className={`rounded-lg border px-4 py-3 text-sm font-[family-name:var(--font-manjari)] ${
                          quiz.status === "CLOSED" &&
                          index === quiz.correct_option
                            ? "border-green-500/40 bg-green-500/10 text-green-300"
                            : "border-white/5 bg-black/20 text-gray-300"
                        }`}
                      >
                        <span className="mr-2 text-gray-500">
                          {String.fromCharCode(65 + index)}.
                        </span>

                        {option}

                        {quiz.status === "CLOSED" &&
                          index === quiz.correct_option && (
                            <span className="ml-2 text-xs font-bold text-green-400">
                              CORRECT ANSWER
                            </span>
                          )}
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    {quiz.status !== "CLOSED" && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => editQuiz(quiz)}
                        className="rounded-lg border border-white/15 px-4 py-2 text-sm text-gray-300 hover:bg-white/10 disabled:opacity-50"
                      >
                        Edit
                      </button>
                    )}

                    {quiz.status === "PUBLISHED" && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleClose(quiz.id)}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-500 disabled:opacity-50"
                      >
                        Close Quiz
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
