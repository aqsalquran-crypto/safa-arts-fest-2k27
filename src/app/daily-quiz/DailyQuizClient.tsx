
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  activateDailyQuizPin,
  checkDailyQuizStatus,
  submitDailyQuizAnswer,
  getDailyQuizLeaderboard,
  getClosedCorrectOption,
} from "./actions";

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

type QuizStatus = {
  success: boolean;
  has_submitted?: boolean;
  status?: string;
  selected_option?: number;
  is_correct?: boolean;
  points?: number;
  correct_option?: number;
  remaining_seconds?: number;
  expired?: boolean;
};

type LeaderboardEntry = {
  full_name: string;
  tag_number: string;
  points: number;
};

type Props = {
  quizzes: QuizMap;
  previousClosedQuizzes: QuizMap;
  error: boolean;
};

type LoginMode = "login" | "activate";

type StreamResults = Record<
  QuizStream,
  {
    leaderboard: LeaderboardEntry[];
    correctOption: number | null;
    loading: boolean;
  }
>;

const inputClass =
  "w-full rounded-2xl border border-white/10 bg-black/30 px-5 py-4 text-white outline-none transition duration-200 placeholder:text-white/30 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-50";

const primaryButtonClass =
  "w-full rounded-2xl bg-emerald-400 px-5 py-4 font-bold text-slate-950 shadow-lg shadow-emerald-500/10 transition duration-200 hover:bg-emerald-300 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40";

const cardClass =
  "rounded-3xl border border-white/10 bg-slate-900/70 shadow-2xl shadow-black/20 backdrop-blur-xl";

function getQuizStream(tagNumber: string): QuizStream | null {
  const tag = tagNumber.trim().toUpperCase();

  if (!tag) return null;

  // TMF and TMB must be checked before the general T prefix.
  if (tag.startsWith("TMF") || tag.startsWith("TMB")) {
    return "CONTINUING";
  }

  if (tag.startsWith("A")) return "CONTINUING";

  if (tag.startsWith("B") || tag.startsWith("T")) {
    return "FRESH";
  }

  return null;
}

export default function DailyQuizClient({
  quizzes,
  previousClosedQuizzes,
  error,
}: Props) {
  const router = useRouter();

  const [tagNumber, setTagNumber] = useState("");
  const [pin, setPin] = useState("");
  const [activeTag, setActiveTag] = useState("");
  const [activePin, setActivePin] = useState("");

  const [loginMode, setLoginMode] = useState<LoginMode>("login");
  const [activationCode, setActivationCode] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  const [quizStatus, setQuizStatus] = useState<QuizStatus | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctOption, setCorrectOption] = useState<number | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(
    null
  );

  const [streamResults, setStreamResults] = useState<StreamResults>({
    CONTINUING: {
      leaderboard: [],
      correctOption: null,
      loading: false,
    },
    FRESH: {
      leaderboard: [],
      correctOption: null,
      loading: false,
    },
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "error"
  );

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const currentStream = getQuizStream(activeTag || tagNumber);
  const quiz = currentStream ? quizzes[currentStream] : null;

  function showError(text: string) {
    setMessageType("error");
    setMessage(text);
  }

  function showSuccess(text: string) {
    setMessageType("success");
    setMessage(text);
  }

  function applyQuizStatus(status: QuizStatus) {
    setQuizStatus(status);

    setSelectedOption(
      typeof status.selected_option === "number"
        ? status.selected_option
        : null
    );

    if (
      status.status === "PUBLISHED" &&
      !status.has_submitted &&
      typeof status.remaining_seconds === "number"
    ) {
      setRemainingSeconds(
        status.expired
          ? 0
          : Math.max(0, Math.min(30, status.remaining_seconds))
      );
    } else {
      setRemainingSeconds(null);
    }
  }

  function formatDate(date: string) {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function formatTime(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remaining
    ).padStart(2, "0")}`;
  }

  const timeExpired =
    quizStatus?.status === "PUBLISHED" &&
    !quizStatus.has_submitted &&
    (quizStatus.expired === true || remainingSeconds === 0);

  function MessageBox() {
    if (!message) return null;

    return (
      <div
        role="status"
        aria-live="polite"
        className={`rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
          messageType === "success"
            ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
            : "border-red-400/20 bg-red-400/10 text-red-300"
        }`}
      >
        {message}
      </div>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Load one closed quiz's leaderboard AND correct answer                  */
  /* ---------------------------------------------------------------------- */

  async function loadClosedResults(quizId: string) {
    try {
      const [boardResult, answerResult] = await Promise.all([
        getDailyQuizLeaderboard(quizId),
        getClosedCorrectOption(quizId),
      ]);

      if (boardResult.success) {
        setLeaderboard(boardResult.data ?? []);
      }

      if (answerResult.success) {
        setCorrectOption(answerResult.data ?? null);
      }
    } catch {
      showError("Unable to load quiz results. Please refresh and try again.");
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Load both public stream leaderboards AND their correct answers         */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    let cancelled = false;

    async function loadBothResults() {
      setStreamResults({
        CONTINUING: {
          leaderboard: [],
          correctOption: null,
          loading: Boolean(previousClosedQuizzes.CONTINUING),
        },
        FRESH: {
          leaderboard: [],
          correctOption: null,
          loading: Boolean(previousClosedQuizzes.FRESH),
        },
      });

      async function loadOne(closedQuiz: Quiz | null) {
        if (!closedQuiz) {
          return {
            leaderboard: [],
            correctOption: null,
          };
        }

        try {
          // IMPORTANT:
          // Fetch the leaderboard and correct answer independently
          // for this exact closed quiz ID.
          const [boardResult, answerResult] = await Promise.all([
            getDailyQuizLeaderboard(closedQuiz.id),
            getClosedCorrectOption(closedQuiz.id),
          ]);

          return {
            leaderboard: boardResult.success
              ? boardResult.data ?? []
              : [],
            correctOption: answerResult.success
              ? answerResult.data ?? null
              : null,
          };
        } catch {
          return {
            leaderboard: [],
            correctOption: null,
          };
        }
      }

      const [dars, hifz] = await Promise.all([
        loadOne(previousClosedQuizzes.CONTINUING),
        loadOne(previousClosedQuizzes.FRESH),
      ]);

      if (cancelled) return;

      setStreamResults({
        CONTINUING: {
          ...dars,
          loading: false,
        },
        FRESH: {
          ...hifz,
          loading: false,
        },
      });
    }

    void loadBothResults();

    return () => {
      cancelled = true;
    };
  }, [
    previousClosedQuizzes.CONTINUING?.id,
    previousClosedQuizzes.FRESH?.id,
  ]);

  /* ---------------------------------------------------------------------- */
  /* Refresh server data                                                     */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    const interval = window.setInterval(() => {
      router.refresh();
    }, 15000);

    return () => window.clearInterval(interval);
  }, [router]);

  /* ---------------------------------------------------------------------- */
  /* Countdown                                                               */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0) return;

    const interval = window.setInterval(() => {
      setRemainingSeconds((current) => {
        if (current === null) return null;
        return Math.max(0, current - 1);
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [remainingSeconds]);

  /* ---------------------------------------------------------------------- */
  /* Check whether admin closed the active quiz                              */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    if (
      !quiz ||
      !activeTag ||
      !activePin ||
      quizStatus?.status !== "PUBLISHED"
    ) {
      return;
    }

    const quizId = quiz.id;
    const currentTag = activeTag;
    const currentPin = activePin;

    let cancelled = false;
    let refreshing = false;

    async function checkForClosure() {
      if (refreshing || cancelled) return;

      refreshing = true;

      try {
        const result = await checkDailyQuizStatus(
          currentTag,
          currentPin,
          quizId
        );

        if (cancelled || !result.success || !result.data) return;

        if (result.data.status === "CLOSED") {
          setQuizStatus(result.data);
          setRemainingSeconds(null);

          await loadClosedResults(quizId);

          if (!cancelled) {
            router.refresh();
          }
        }
      } catch (err) {
        console.error("Daily Quiz status refresh failed:", err);
      } finally {
        refreshing = false;
      }
    }

    void checkForClosure();

    const interval = window.setInterval(() => {
      void checkForClosure();
    }, 5000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [quiz?.id, activeTag, activePin, quizStatus?.status, router]);

  /* ---------------------------------------------------------------------- */
  /* Login                                                                   */
  /* ---------------------------------------------------------------------- */

  async function handleLogin() {
    if (loading) return;

    const tag = tagNumber.trim().toUpperCase();
    const studentPin = pin.trim();

    if (!tag) {
      showError("Please enter your Tag Number.");
      return;
    }

    const stream = getQuizStream(tag);

    if (!stream) {
      showError("Invalid Tag Number prefix. Please check your Tag Number.");
      return;
    }

    const selectedQuiz = quizzes[stream];

    if (!selectedQuiz) {
      showError(
        stream === "FRESH"
          ? "Today's HIFZ quiz has not been published yet."
          : "Today's DARS quiz has not been published yet."
      );
      return;
    }

    if (!/^\d{6}$/.test(studentPin)) {
      showError("Please enter your 6-digit PIN.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const result = await checkDailyQuizStatus(
        tag,
        studentPin,
        selectedQuiz.id
      );

      if (!result.success || !result.data) {
        showError(result.message || "Invalid credentials.");
        return;
      }

      setActiveTag(tag);
      setActivePin(studentPin);
      applyQuizStatus(result.data);
      setPin("");

      if (result.data.status === "CLOSED") {
        await loadClosedResults(selectedQuiz.id);
      }
    } catch {
      showError("Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* PIN activation                                                          */
  /* ---------------------------------------------------------------------- */

  async function handleActivation() {
    if (loading) return;

    const tag = tagNumber.trim().toUpperCase();
    const code = activationCode.trim().toUpperCase();

    if (!tag) {
      showError("Please enter your Tag Number.");
      return;
    }

    const stream = getQuizStream(tag);

    if (!stream) {
      showError("Invalid Tag Number prefix. Please check your Tag Number.");
      return;
    }

    if (!code) {
      showError("Please enter your Activation Code.");
      return;
    }

    if (!/^\d{6}$/.test(newPin)) {
      showError("Your PIN must contain exactly 6 digits.");
      return;
    }

    if (newPin !== confirmPin) {
      showError("The PINs do not match.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const activationResult = await activateDailyQuizPin(
        tag,
        code,
        newPin
      );

      if (!activationResult.success) {
        showError(activationResult.message || "PIN activation failed.");
        return;
      }

      const selectedQuiz = quizzes[stream];

      setActivationCode("");
      setNewPin("");
      setConfirmPin("");

      if (!selectedQuiz) {
        setLoginMode("login");
        setPin("");

        showSuccess(
          "PIN activated successfully! You can log in when your stream's question is published."
        );
        return;
      }

      const statusResult = await checkDailyQuizStatus(
        tag,
        newPin,
        selectedQuiz.id
      );

      if (!statusResult.success || !statusResult.data) {
        setLoginMode("login");
        showSuccess(
          "PIN created successfully. Please sign in using Student Login."
        );
        return;
      }

      setActiveTag(tag);
      setActivePin(newPin);
      applyQuizStatus(statusResult.data);

      if (statusResult.data.status === "CLOSED") {
        await loadClosedResults(selectedQuiz.id);
      }
    } catch {
      showError("Unable to activate your PIN. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Submit answer                                                           */
  /* ---------------------------------------------------------------------- */

  async function handleSubmit() {
    if (submitting) return;

    const stream = getQuizStream(activeTag);
    const selectedQuiz = stream ? quizzes[stream] : null;

    if (!selectedQuiz || !activeTag || !activePin) {
      showError("Please log in again.");
      return;
    }

    if (remainingSeconds === null || remainingSeconds <= 0) {
      setRemainingSeconds(0);
      showError("Time expired. Quiz locked.");
      return;
    }

    if (selectedOption === null) {
      showError("Please select an answer.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const result = await submitDailyQuizAnswer(
        activeTag,
        activePin,
        selectedQuiz.id,
        selectedOption
      );

      if (!result.success) {
        if (
          result.message?.toLowerCase().includes("time expired") ||
          result.message?.toLowerCase().includes("quiz locked")
        ) {
          setRemainingSeconds(0);
          showError("Time expired. Quiz locked.");
        } else {
          showError(result.message || "Submission failed.");
        }

        const statusResult = await checkDailyQuizStatus(
          activeTag,
          activePin,
          selectedQuiz.id
        );

        if (statusResult.success && statusResult.data) {
          applyQuizStatus(statusResult.data);

          if (statusResult.data.status === "CLOSED") {
            await loadClosedResults(selectedQuiz.id);
          }
        }

        return;
      }

      setRemainingSeconds(null);

      setQuizStatus({
        success: true,
        has_submitted: true,
        status: "PUBLISHED",
      });

      showSuccess("Your answer has been submitted successfully.");
    } catch {
      showError("Unable to submit your answer. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Logout                                                                  */
  /* ---------------------------------------------------------------------- */

  function handleLogout() {
    setActiveTag("");
    setActivePin("");
    setTagNumber("");
    setPin("");
    setQuizStatus(null);
    setSelectedOption(null);
    setCorrectOption(null);
    setLeaderboard([]);
    setRemainingSeconds(null);
    setMessage("");
    setMessageType("error");
    setLoginMode("login");
    setActivationCode("");
    setNewPin("");
    setConfirmPin("");
  }

  function changeLoginMode(mode: LoginMode) {
    setLoginMode(mode);
    setMessage("");
    setMessageType("error");
    setPin("");
    setActivationCode("");
    setNewPin("");
    setConfirmPin("");
  }

  /* ---------------------------------------------------------------------- */
  /* Activation form                                                         */
  /* ---------------------------------------------------------------------- */

  function ActivationForm() {
    return (
      <div className="mx-auto max-w-md">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-3xl">
            🔐
          </div>

          <h2 className="font-[family-name:var(--font-anek-malayalam)] text-2xl font-bold">
            Create Your PIN
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-white/50">
            Enter the Activation Code provided by your admin and create
            your private 6-digit PIN.
          </p>
        </div>

        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void handleActivation();
          }}
        >
          <input
            type="text"
            value={tagNumber}
            onChange={(event) => setTagNumber(event.target.value)}
            placeholder="Enter your Tag Number"
            autoComplete="off"
            disabled={loading}
            required
            className={inputClass}
          />

          <input
            type="text"
            value={activationCode}
            onChange={(event) =>
              setActivationCode(event.target.value.toUpperCase())
            }
            placeholder="Enter your Activation Code"
            autoComplete="off"
            disabled={loading}
            required
            className={inputClass}
          />

          <input
            type="password"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            value={newPin}
            onChange={(event) =>
              setNewPin(event.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="Create 6-digit PIN"
            autoComplete="new-password"
            disabled={loading}
            required
            className={`${inputClass} tracking-[0.35em]`}
          />

          <input
            type="password"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            value={confirmPin}
            onChange={(event) =>
              setConfirmPin(
                event.target.value.replace(/\D/g, "").slice(0, 6)
              )
            }
            placeholder="Confirm 6-digit PIN"
            autoComplete="new-password"
            disabled={loading}
            required
            className={`${inputClass} tracking-[0.35em]`}
          />

          <MessageBox />

          <button
            type="submit"
            disabled={loading}
            className={primaryButtonClass}
          >
            {loading ? "Activating..." : "Activate PIN"}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-5 text-center">
          <button
            type="button"
            disabled={loading}
            onClick={() => changeLoginMode("login")}
            className="text-sm font-semibold text-emerald-300 transition hover:text-emerald-200 disabled:opacity-50"
          >
            Back to Student Login
          </button>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Login form                                                              */
  /* ---------------------------------------------------------------------- */

  function LoginForm() {
    return (
      <div className="mx-auto max-w-md">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-3xl">
            👤
          </div>

          <h2 className="font-[family-name:var(--font-anek-malayalam)] text-2xl font-bold sm:text-3xl">
            Student Login
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-white/50">
            Enter your Tag Number and 6-digit PIN to participate.
          </p>
        </div>

        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void handleLogin();
          }}
        >
          <input
            type="text"
            value={tagNumber}
            onChange={(event) => setTagNumber(event.target.value)}
            placeholder="Enter your Tag Number"
            autoComplete="off"
            required
            disabled={loading}
            className={inputClass}
          />

          <input
            type="password"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            value={pin}
            onChange={(event) =>
              setPin(event.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="Enter your 6-digit PIN"
            autoComplete="current-password"
            required
            disabled={loading}
            className={`${inputClass} tracking-[0.35em]`}
          />

          {tagNumber.trim() && !currentStream && (
            <p className="text-sm text-red-300">
              Invalid Tag Number prefix. Please check your Tag Number.
            </p>
          )}

          <MessageBox />

          <button
            type="submit"
            disabled={loading}
            className={primaryButtonClass}
          >
            {loading ? "Checking..." : "Login to Daily Quiz"}
          </button>
        </form>

        <div className="mt-7 border-t border-white/10 pt-6 text-center">
          <p className="text-sm text-white/50">
            First time using Daily Quiz?
          </p>

          <button
            type="button"
            disabled={loading}
            onClick={() => changeLoginMode("activate")}
            className="mt-2 text-sm font-bold text-emerald-300 transition hover:text-emerald-200 disabled:opacity-50"
          >
            Activate your PIN
          </button>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Public leaderboard card                                                 */
  /* ---------------------------------------------------------------------- */

  function LeaderboardCard({
    stream,
    title,
    subtitle,
  }: {
    stream: QuizStream;
    title: string;
    subtitle: string;
  }) {
    const closedQuiz = previousClosedQuizzes[stream];
    const result = streamResults[stream];

    const answerText =
      result.correctOption !== null && closedQuiz
        ? closedQuiz.options[result.correctOption]
        : null;

    return (
      <section className={`${cardClass} overflow-hidden`}>
        <div className="border-b border-white/10 px-5 py-5 sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                {subtitle}
              </p>

              <h2 className="mt-1 font-[family-name:var(--font-anek-malayalam)] text-2xl font-extrabold sm:text-3xl">
                {title}
              </h2>
            </div>

            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              {closedQuiz ? "Final Results" : "Awaiting Results"}
            </span>
          </div>

          {closedQuiz && (
            <p className="mt-2 text-xs text-white/40">
              Latest closed quiz · {formatDate(closedQuiz.quiz_date)}
            </p>
          )}
        </div>

        <div className="space-y-5 p-5 sm:p-7">
          {!closedQuiz ? (
            <p className="rounded-xl bg-black/20 p-5 text-center text-sm leading-relaxed text-white/50">
              No completed quiz results available yet. The leaderboard and
              correct answer will appear after this stream&apos;s quiz is
              closed.
            </p>
          ) : result.loading ? (
            <p className="rounded-xl bg-black/20 p-5 text-center text-sm text-white/50">
              Loading quiz results...
            </p>
          ) : (
            <>
              {/* CORRECT ANSWER: loaded separately for this stream */}
              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                  Closed Quiz · Correct Answer
                </p>

                <p className="mt-3 font-[family-name:var(--font-manjari)] text-lg font-bold leading-relaxed text-white">
                  {answerText ?? "Correct answer unavailable"}
                </p>

                {closedQuiz.question && (
                  <div className="mt-4 border-t border-white/10 pt-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                      Question
                    </p>

                    <p className="mt-2 font-[family-name:var(--font-manjari)] text-sm leading-relaxed text-white/70">
                      {closedQuiz.question}
                    </p>
                  </div>
                )}
              </div>

              {/* LEADERBOARD */}
              <div>
                <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                  Final Standings
                </p>

                {result.leaderboard.length === 0 ? (
                  <p className="rounded-xl bg-black/20 p-5 text-center text-sm text-white/50">
                    No submissions were recorded for this quiz.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {result.leaderboard.map((entry, index) => (
                      <div
                        key={entry.tag_number}
                        className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-4 ${
                          index === 0
                            ? "border-amber-300/20 bg-amber-300/10"
                            : "border-white/5 bg-black/20"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
                              index === 0
                                ? "bg-amber-300 text-slate-950"
                                : index === 1
                                  ? "bg-slate-300/20 text-slate-200"
                                  : index === 2
                                    ? "bg-orange-400/15 text-orange-300"
                                    : "bg-white/10 text-white/60"
                            }`}
                          >
                            {index + 1}
                          </span>

                          <div className="min-w-0">
                            <p className="truncate font-bold text-white">
                              {entry.full_name}
                            </p>

                            <p className="mt-1 text-xs text-white/40">
                              {entry.tag_number}
                            </p>
                          </div>
                        </div>

                        <p className="shrink-0 text-lg font-extrabold text-emerald-300">
                          {entry.points}
                          <span className="ml-1 text-[10px] font-semibold text-white/40">
                            PTS
                          </span>
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Error screen                                                            */
  /* ---------------------------------------------------------------------- */

  if (error) {
    return (
      <main className="daily-quiz-page flex min-h-screen items-center justify-center px-4 py-12">
        <div className={`${cardClass} w-full max-w-lg p-8 text-center`}>
          <div className="mb-4 text-4xl">⚠️</div>

          <h1 className="text-xl font-bold text-red-300">
            Unable to load Daily Quiz
          </h1>

          <p className="mt-3 text-sm text-white/50">
            Please try again later.
          </p>
        </div>
      </main>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Main UI                                                                 */
  /* ---------------------------------------------------------------------- */

  return (
    <main className="daily-quiz-page relative min-h-screen overflow-hidden px-4 py-10 text-white sm:px-6 sm:py-16">
      <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="pointer-events-none absolute -right-32 top-96 h-80 w-80 rounded-full bg-teal-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-3xl">
        <header className="mb-10 text-center sm:mb-12">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />

            <span className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-300">
              WAQOOLU 2K27
            </span>
          </div>

          <h1 className="font-[family-name:var(--font-anek-malayalam)] text-4xl font-extrabold tracking-tight sm:text-6xl">
            Daily <span className="text-emerald-400">Quiz</span>
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/50 sm:text-base">
            One question. Every day. Test your knowledge.
          </p>

          <div className="mx-auto mt-7 h-px w-24 bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />
        </header>

        {!activeTag ? (
          <section className={`${cardClass} p-6 sm:p-10`}>
            {loginMode === "login" ? <LoginForm /> : <ActivationForm />}

            {loginMode === "login" && (
              <div className="mt-8 border-t border-white/10 pt-6 text-center">
                <p className="text-xs leading-relaxed text-white/40">
                  Your quiz stream is selected automatically using your
                  Tag Number.
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                  <span className="rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-2 text-sky-300">
                    DARS · A / TMF / TMB
                  </span>

                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-emerald-300">
                    HIFZ · B / T
                  </span>
                </div>
              </div>
            )}
          </section>
        ) : (
          <div className="space-y-6">
            {!quiz ? (
              <section className={`${cardClass} p-7 text-center sm:p-10`}>
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-3xl">
                  🧠
                </div>

                <h2 className="font-[family-name:var(--font-anek-malayalam)] text-2xl font-bold">
                  Quiz Not Available
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-white/50">
                  Your stream&apos;s quiz has not been published yet.
                  Please check again later.
                </p>

                <button
                  type="button"
                  onClick={handleLogout}
                  className={`${primaryButtonClass} mt-7 max-w-xs`}
                >
                  Logout
                </button>
              </section>
            ) : (
              <section className={`${cardClass} overflow-hidden`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-5 sm:px-8">
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Daily Challenge
                  </span>

                  <span className="text-xs font-medium text-white/40 sm:text-sm">
                    {formatDate(quiz.quiz_date)}
                  </span>
                </div>

                <div className="p-6 sm:p-8">
                  <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/40">
                        Logged in as
                      </p>

                      <p className="mt-1 text-lg font-bold text-emerald-300">
                        {activeTag}
                      </p>

                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-white/35">
                        {currentStream === "FRESH"
                          ? "HIFZ Stream"
                          : "DARS Stream"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-bold text-white/60 transition hover:border-red-400/40 hover:bg-red-400/10 hover:text-red-300"
                    >
                      Logout
                    </button>
                  </div>

                  <div className="mb-7 rounded-2xl border border-emerald-400/15 bg-gradient-to-br from-emerald-400/10 to-transparent p-5 sm:p-7">
                    <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.25em] text-emerald-300">
                      Today&apos;s Question
                    </p>

                    <h2 className="font-[family-name:var(--font-manjari)] text-xl font-bold leading-relaxed sm:text-2xl">
                      {quiz.question}
                    </h2>
                  </div>

                  {quizStatus?.status === "PUBLISHED" &&
                    !quizStatus.has_submitted && (
                      <div
                        className={`mb-7 rounded-2xl border p-6 text-center transition ${
                          timeExpired
                            ? "border-red-400/30 bg-red-400/10"
                            : remainingSeconds !== null &&
                                remainingSeconds <= 10
                              ? "border-amber-400/30 bg-amber-400/10"
                              : "border-emerald-400/20 bg-emerald-400/10"
                        }`}
                      >
                        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-white/50">
                          Time Remaining
                        </p>

                        <p
                          className={`mt-3 font-mono text-5xl font-extrabold tabular-nums sm:text-6xl ${
                            timeExpired
                              ? "text-red-400"
                              : remainingSeconds !== null &&
                                  remainingSeconds <= 10
                                ? "text-amber-300"
                                : "text-emerald-300"
                          }`}
                        >
                          {remainingSeconds === null
                            ? "--:--"
                            : formatTime(remainingSeconds)}
                        </p>

                        <div className="mx-auto mt-4 h-1.5 max-w-xs overflow-hidden rounded-full bg-black/30">
                          <div
                            className={`h-full rounded-full transition-all duration-1000 ${
                              timeExpired
                                ? "bg-red-400"
                                : remainingSeconds !== null &&
                                    remainingSeconds <= 10
                                  ? "bg-amber-300"
                                  : "bg-emerald-400"
                            }`}
                            style={{
                              width: `${
                                remainingSeconds === null
                                  ? 0
                                  : (remainingSeconds / 30) * 100
                              }%`,
                            }}
                          />
                        </div>

                        <p className="mt-4 text-xs text-white/50">
                          You have 30 seconds to submit your answer.
                        </p>
                      </div>
                    )}

                  {quizStatus?.has_submitted &&
                  quizStatus.status !== "CLOSED" ? (
                    <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-6 text-center">
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/15 text-3xl text-emerald-300">
                        ✓
                      </div>

                      <h3 className="font-[family-name:var(--font-anek-malayalam)] text-xl font-bold text-emerald-300">
                        Answer Submitted!
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-white/60">
                        Your answer has been recorded successfully. The
                        leaderboard and correct answer will be available
                        after the quiz is closed.
                      </p>
                    </div>
                  ) : quizStatus?.status === "CLOSED" ? (
                    <div className="space-y-7">
                      <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-6 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/15 text-3xl">
                          🏁
                        </div>

                        <h3 className="font-[family-name:var(--font-anek-malayalam)] text-2xl font-bold text-emerald-300">
                          Quiz Closed
                        </h3>

                        <p className="mt-2 text-sm text-white/50">
                          Today&apos;s quiz results are now available.
                        </p>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-black/20 p-5 sm:p-6">
                        <h3 className="font-[family-name:var(--font-anek-malayalam)] text-xl font-bold">
                          Your Result
                        </h3>

                        {quizStatus.has_submitted ? (
                          <>
                            <div className="mt-5 rounded-xl bg-white/[0.04] p-4">
                              <p className="text-xs font-bold uppercase tracking-wider text-white/40">
                                Your Answer
                              </p>

                              <p className="mt-2 font-[family-name:var(--font-manjari)] text-lg font-bold">
                                {quiz.options[
                                  quizStatus.selected_option ?? -1
                                ] ?? "Not available"}
                              </p>
                            </div>

                            <p
                              className={`mt-5 text-lg font-bold ${
                                quizStatus.is_correct
                                  ? "text-emerald-300"
                                  : "text-red-300"
                              }`}
                            >
                              {quizStatus.is_correct
                                ? "Correct Answer!"
                                : "Incorrect Answer"}
                            </p>

                            <p className="mt-2 text-3xl font-extrabold text-emerald-300">
                              {quizStatus.points ?? 0}
                              <span className="ml-1 text-sm font-semibold text-white/40">
                                / 10 points
                              </span>
                            </p>
                          </>
                        ) : (
                          <p className="mt-4 rounded-xl bg-white/[0.04] p-4 text-sm leading-relaxed text-white/60">
                            You did not submit an answer for today&apos;s
                            quiz.
                          </p>
                        )}

                        <div className="mt-6 border-t border-white/10 pt-5">
                          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
                            Correct Answer
                          </p>

                          <p className="mt-3 font-[family-name:var(--font-manjari)] text-lg font-bold text-white">
                            {correctOption !== null
                              ? quiz.options[correctOption] ??
                                "Answer unavailable"
                              : "Loading correct answer..."}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-emerald-400/10 to-transparent p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                              Final Standings
                            </p>

                            <h3 className="mt-1 font-[family-name:var(--font-anek-malayalam)] text-2xl font-bold">
                              {currentStream === "CONTINUING"
                                ? "DARS Leaderboard"
                                : "HIFZ Leaderboard"}
                            </h3>
                          </div>

                          <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                            Final Results
                          </span>
                        </div>

                        {leaderboard.length === 0 ? (
                          <p className="mt-6 rounded-xl bg-black/20 p-5 text-center text-sm text-white/50">
                            No submissions were recorded for this quiz.
                          </p>
                        ) : (
                          <div className="mt-6 space-y-3">
                            {leaderboard.map((entry, index) => (
                              <div
                                key={entry.tag_number}
                                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-4 ${
                                  index === 0
                                    ? "border-amber-300/20 bg-amber-300/10"
                                    : "border-white/5 bg-black/20"
                                }`}
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <span
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
                                      index === 0
                                        ? "bg-amber-300 text-slate-950"
                                        : index === 1
                                          ? "bg-slate-300/20 text-slate-200"
                                          : index === 2
                                            ? "bg-orange-400/15 text-orange-300"
                                            : "bg-white/10 text-white/60"
                                    }`}
                                  >
                                    {index + 1}
                                  </span>

                                  <div className="min-w-0">
                                    <p className="truncate font-bold text-white">
                                      {entry.full_name}
                                    </p>

                                    <p className="mt-1 text-xs text-white/40">
                                      {entry.tag_number}
                                    </p>
                                  </div>
                                </div>

                                <p className="shrink-0 text-lg font-extrabold text-emerald-300">
                                  {entry.points}
                                  <span className="ml-1 text-[10px] font-semibold text-white/40">
                                    PTS
                                  </span>
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : timeExpired ? (
                    <div className="rounded-2xl border border-red-400/20 bg-red-400/10 p-6 text-center">
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-400/10 text-3xl">
                        ⏱
                      </div>

                      <h3 className="font-[family-name:var(--font-anek-malayalam)] text-2xl font-bold text-red-300">
                        Time Expired
                      </h3>

                      <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-red-300/70">
                        Quiz Locked
                      </p>

                      <p className="mt-4 text-sm leading-relaxed text-white/60">
                        Your 30-second time limit has ended. No answer was
                        submitted and no points were awarded.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <h3 className="font-[family-name:var(--font-anek-malayalam)] text-xl font-bold">
                          Choose Your Answer
                        </h3>

                        <span className="text-xs text-white/40">
                          {quiz.options.length} options
                        </span>
                      </div>

                      <div className="space-y-3">
                        {quiz.options.map((option, index) => (
                          <button
                            key={index}
                            type="button"
                            disabled={
                              remainingSeconds === null ||
                              remainingSeconds <= 0 ||
                              submitting
                            }
                            onClick={() => setSelectedOption(index)}
                            aria-pressed={selectedOption === index}
                            className={`group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition duration-200 sm:p-5 ${
                              selectedOption === index
                                ? "border-emerald-400/60 bg-emerald-400/10 shadow-lg shadow-emerald-500/5"
                                : "border-white/10 bg-black/20 hover:border-emerald-400/30 hover:bg-white/[0.04]"
                            } disabled:cursor-not-allowed disabled:opacity-40`}
                          >
                            <span
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold transition ${
                                selectedOption === index
                                  ? "bg-emerald-400 text-slate-950"
                                  : "bg-white/10 text-white/60 group-hover:bg-emerald-400/10 group-hover:text-emerald-300"
                              }`}
                            >
                              {String.fromCharCode(65 + index)}
                            </span>

                            <span className="min-w-0 flex-1 font-[family-name:var(--font-manjari)] text-base font-semibold leading-relaxed sm:text-lg">
                              {option}
                            </span>

                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                selectedOption === index
                                  ? "border-emerald-400 bg-emerald-400"
                                  : "border-white/20"
                              }`}
                            >
                              {selectedOption === index && (
                                <span className="h-2 w-2 rounded-full bg-slate-950" />
                              )}
                            </span>
                          </button>
                        ))}
                      </div>

                      {message && (
                        <div className="mt-5">
                          <MessageBox />
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => void handleSubmit()}
                        disabled={
                          selectedOption === null ||
                          submitting ||
                          remainingSeconds === null ||
                          remainingSeconds <= 0
                        }
                        className={`${primaryButtonClass} mt-7`}
                      >
                        {submitting
                          ? "Submitting Answer..."
                          : "Submit Answer"}
                      </button>

                      <p className="mt-4 text-center text-xs leading-relaxed text-white/40">
                        You can submit only once. Your answer cannot be
                        changed after submission.
                      </p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {quiz && (
              <section className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className={`${cardClass} p-5 text-center`}>
                  <p className="text-2xl font-extrabold text-emerald-300 sm:text-3xl">
                    1–10
                  </p>

                  <p className="mt-2 text-xs leading-relaxed text-white/50">
                    Speed-based Correct Answer
                  </p>
                </div>

                <div className={`${cardClass} p-5 text-center`}>
                  <p className="text-2xl font-extrabold text-white sm:text-3xl">
                    0
                  </p>

                  <p className="mt-2 text-xs leading-relaxed text-white/50">
                    Wrong Answer / Timeout
                  </p>
                </div>
              </section>
            )}
          </div>
        )}

        {/* Both public leaderboards */}
        {!activeTag && loginMode === "login" && (
          <section className="mt-8 space-y-6">
            <div className="text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-emerald-300">
                Separate Stream Results
              </p>

              <h2 className="mt-2 font-[family-name:var(--font-anek-malayalam)] text-3xl font-extrabold">
                Leaderboards
              </h2>

              <p className="mt-2 text-xs leading-relaxed text-white/40">
                Each leaderboard displays its question, correct answer and
                results only after its own quiz is closed.
              </p>
            </div>

            <LeaderboardCard
              stream="CONTINUING"
              title="DARS LEADERBOARD"
              subtitle="A · TMF · TMB"
            />

            <LeaderboardCard
              stream="FRESH"
              title="HIFZ LEADERBOARD"
              subtitle="B · T"
            />
          </section>
        )}

        <footer className="mt-12 pb-4 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/25">
            WAQOOLU | SAFA ARTS FEST 2K27
          </p>
        </footer>
      </div>
    </main>
  );
}
