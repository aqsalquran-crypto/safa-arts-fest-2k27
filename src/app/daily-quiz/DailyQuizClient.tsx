
"use client";

import { useEffect, useState } from "react";
import {
  activateDailyQuizPin,
  checkDailyQuizStatus,
  submitDailyQuizAnswer,
  getDailyQuizLeaderboard,
  getClosedCorrectOption,
} from "./actions";

type Quiz = {
  id: string;
  quiz_date: string;
  question: string;
  options: string[];
  status: "PUBLISHED" | "CLOSED";
};

type QuizStatus = {
  success: boolean;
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

type Props = {
  quiz: Quiz | null;
  error: boolean;
};

type LoginMode = "login" | "activate";

export default function DailyQuizClient({ quiz, error }: Props) {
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

  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("error");

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Countdown: the server remains the source of truth.
  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0) {
      return;
    }

    const interval = window.setInterval(() => {
      setRemainingSeconds((current) => {
        if (current === null) return null;
        return Math.max(0, current - 1);
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [remainingSeconds]);

  function showError(text: string) {
    setMessageType("error");
    setMessage(text);
  }

  function showSuccess(text: string) {
    setMessageType("success");
    setMessage(text);
  }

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

  function applyQuizStatus(status: QuizStatus) {
    setQuizStatus(status);

    setSelectedOption(
      typeof status.selected_option === "number"
        ? status.selected_option
        : null
    );

    if (
      typeof status.remaining_seconds === "number" &&
      status.status === "PUBLISHED" &&
      !status.has_submitted
    ) {
      setRemainingSeconds(
        status.expired
          ? 0
          : Math.max(0, status.remaining_seconds)
      );
    } else {
      setRemainingSeconds(null);
    }
  }

  async function handleLogin() {
    if (loading || !quiz) return;

    const tag = tagNumber.trim();
    const studentPin = pin.trim();

    if (!tag) {
      showError("Please enter your Tag Number.");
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
        quiz.id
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
        await loadClosedResults(quiz.id);
      }
    } catch {
      showError("Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleActivation() {
    if (loading) return;

    const tag = tagNumber.trim();
    const code = activationCode.trim().toUpperCase();

    if (!tag) {
      showError("Please enter your Tag Number.");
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
      // Activation is independent of whether a quiz exists.
      const activationResult = await activateDailyQuizPin(
        tag,
        code,
        newPin
      );

      if (!activationResult.success) {
        showError(
          activationResult.message || "PIN activation failed."
        );
        return;
      }

      // No question published: do not create a quiz session.
      // Therefore, no timer starts here.
      if (!quiz) {
        setLoginMode("login");
        setActivationCode("");
        setNewPin("");
        setConfirmPin("");
        setPin("");

        showSuccess(
          "PIN activated successfully! You can log in when today's question is published."
        );

        return;
      }

      // A quiz exists: retrieve the student's quiz status.
      const statusResult = await checkDailyQuizStatus(
        tag,
        newPin,
        quiz.id
      );

      setActivationCode("");
      setNewPin("");
      setConfirmPin("");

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
        await loadClosedResults(quiz.id);
      }
    } catch {
      showError("Unable to activate your PIN. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit() {
    if (submitting) return;

    if (!quiz || !activeTag || !activePin) {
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
        quiz.id,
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

        // Refresh server status without restarting the timer.
        const statusResult = await checkDailyQuizStatus(
          activeTag,
          activePin,
          quiz.id
        );

        if (statusResult.success && statusResult.data) {
          applyQuizStatus(statusResult.data);

          if (statusResult.data.status === "CLOSED") {
            await loadClosedResults(quiz.id);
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

  function formatDate(date: string) {
    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );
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

  if (error) {
    return (
      <main className="daily-quiz-page min-h-screen px-4 py-12 sm:px-6">
        <p className="text-red-400">
          Unable to load Daily Quiz. Please try again later.
        </p>
      </main>
    );
  }

  return (
    <main className="daily-quiz-page min-h-screen px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.35em] text-emerald-400">
            WAQOOLU 2K27
          </p>

          <h1 className="font-[family-name:var(--font-anek-malayalam)] text-4xl font-bold sm:text-5xl">
            Daily Quiz
          </h1>

          <p className="mt-3 text-sm text-white/50">
            One question. Every day. Test your knowledge.
          </p>
        </div>

        {/* No published question: activation is still available. */}
        {!quiz ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-10">
            <div className="mb-5 text-center">
              <div className="mb-5 text-5xl">🧠</div>

              <h2 className="font-[family-name:var(--font-anek-malayalam)] text-2xl font-bold">
                Today&apos;s Quiz
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-white/50">
                Today&apos;s question has not been published yet.
                You can activate your PIN now and return when the
                question becomes available.
              </p>
            </div>

            {loginMode === "login" ? (
              <div className="mx-auto mt-8 max-w-md text-center">
                {message && (
                  <p
                    role="status"
                    aria-live="polite"
                    className={`mb-5 rounded-xl border p-4 text-sm leading-relaxed ${
                      messageType === "success"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                        : "border-red-500/30 bg-red-500/10 text-red-400"
                    }`}
                  >
                    {message}
                  </p>
                )}

                <p className="text-sm text-white/50">
                  First time using Daily Quiz?
                </p>

                <button
                  type="button"
                  onClick={() => changeLoginMode("activate")}
                  className="mt-4 w-full rounded-xl bg-emerald-500 px-5 py-4 font-bold text-black transition hover:bg-emerald-400"
                >
                  Activate Your PIN
                </button>
              </div>
            ) : (
              <div className="mx-auto mt-8 max-w-md">
                <h3 className="font-[family-name:var(--font-anek-malayalam)] text-center text-2xl font-bold">
                  Create Your PIN
                </h3>

                <p className="mt-2 text-center text-sm leading-relaxed text-white/50">
                  Enter the Activation Code provided by your admin.
                  Create a private 6-digit PIN for future quiz logins.
                </p>

                <form
                  className="mt-6 space-y-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    handleActivation();
                  }}
                >
                  <input
                    type="text"
                    value={tagNumber}
                    onChange={(event) =>
                      setTagNumber(event.target.value)
                    }
                    placeholder="Enter your Tag Number"
                    autoComplete="off"
                    disabled={loading}
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-5 py-4 text-white outline-none transition placeholder:text-white/30 focus:border-emerald-500 disabled:opacity-50"
                  />

                  <input
                    type="text"
                    value={activationCode}
                    onChange={(event) =>
                      setActivationCode(
                        event.target.value.toUpperCase()
                      )
                    }
                    placeholder="Enter your Activation Code"
                    autoComplete="off"
                    disabled={loading}
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-5 py-4 text-white outline-none transition placeholder:text-white/30 focus:border-emerald-500 disabled:opacity-50"
                  />

                  <input
                    type="password"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={newPin}
                    onChange={(event) =>
                      setNewPin(
                        event.target.value
                          .replace(/\D/g, "")
                          .slice(0, 6)
                      )
                    }
                    placeholder="Create 6-digit PIN"
                    autoComplete="new-password"
                    disabled={loading}
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-5 py-4 tracking-[0.35em] text-white outline-none transition placeholder:tracking-normal placeholder:text-white/30 focus:border-emerald-500 disabled:opacity-50"
                  />

                  <input
                    type="password"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={confirmPin}
                    onChange={(event) =>
                      setConfirmPin(
                        event.target.value
                          .replace(/\D/g, "")
                          .slice(0, 6)
                      )
                    }
                    placeholder="Confirm 6-digit PIN"
                    autoComplete="new-password"
                    disabled={loading}
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-5 py-4 tracking-[0.35em] text-white outline-none transition placeholder:tracking-normal placeholder:text-white/30 focus:border-emerald-500 disabled:opacity-50"
                  />

                  {message && (
                    <p
                      role="alert"
                      className={`text-sm leading-relaxed ${
                        messageType === "success"
                          ? "text-emerald-400"
                          : "text-red-400"
                      }`}
                    >
                      {message}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-emerald-500 px-5 py-4 font-bold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? "Activating..." : "Activate PIN"}
                  </button>
                </form>

                <div className="mt-6 border-t border-white/10 pt-5 text-center">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => changeLoginMode("login")}
                    className="text-sm font-bold text-emerald-400 transition hover:text-emerald-300 disabled:opacity-50"
                  >
                    Back
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Quiz information */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-emerald-500/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Daily Challenge
                </span>

                <span className="text-sm text-white/40">
                  {formatDate(quiz.quiz_date)}
                </span>
              </div>

              {!activeTag ? (
                <div>
                  {loginMode === "login" ? (
                    <>
                      <h2 className="font-[family-name:var(--font-anek-malayalam)] text-2xl font-bold">
                        Student Login
                      </h2>

                      <p className="mt-2 text-sm text-white/50">
                        Enter your Tag Number and 6-digit PIN to participate.
                      </p>

                      <form
                        className="mt-6 space-y-4"
                        onSubmit={(event) => {
                          event.preventDefault();
                          handleLogin();
                        }}
                      >
                        <input
                          type="text"
                          value={tagNumber}
                          onChange={(event) =>
                            setTagNumber(event.target.value)
                          }
                          placeholder="Enter your Tag Number"
                          autoComplete="off"
                          required
                          disabled={loading}
                          className="w-full rounded-xl border border-white/10 bg-black/40 px-5 py-4 text-white outline-none transition placeholder:text-white/30 focus:border-emerald-500 disabled:opacity-50"
                        />

                        <input
                          type="password"
                          inputMode="numeric"
                          pattern="[0-9]{6}"
                          maxLength={6}
                          value={pin}
                          onChange={(event) =>
                            setPin(
                              event.target.value
                                .replace(/\D/g, "")
                                .slice(0, 6)
                            )
                          }
                          placeholder="Enter your 6-digit PIN"
                          autoComplete="current-password"
                          required
                          disabled={loading}
                          className="w-full rounded-xl border border-white/10 bg-black/40 px-5 py-4 tracking-[0.35em] text-white outline-none transition placeholder:tracking-normal placeholder:text-white/30 focus:border-emerald-500 disabled:opacity-50"
                        />

                        {message && (
                          <p
                            role="alert"
                            className={`text-sm ${
                              messageType === "success"
                                ? "text-emerald-400"
                                : "text-red-400"
                            }`}
                          >
                            {message}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full rounded-xl bg-emerald-500 px-5 py-4 font-bold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {loading ? "Checking..." : "Login"}
                        </button>
                      </form>

                      <div className="mt-6 border-t border-white/10 pt-5 text-center">
                        <p className="text-sm text-white/50">
                          First time using Daily Quiz?
                        </p>

                        <button
                          type="button"
                          onClick={() => changeLoginMode("activate")}
                          className="mt-2 text-sm font-bold text-emerald-400 transition hover:text-emerald-300"
                        >
                          Activate your PIN
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <h2 className="font-[family-name:var(--font-anek-malayalam)] text-2xl font-bold">
                        Create Your PIN
                      </h2>

                      <p className="mt-2 text-sm leading-relaxed text-white/50">
                        Enter the Activation Code provided by your admin.
                        Create a private 6-digit PIN for future quiz logins.
                      </p>

                      <form
                        className="mt-6 space-y-4"
                        onSubmit={(event) => {
                          event.preventDefault();
                          handleActivation();
                        }}
                      >
                        <input
                          type="text"
                          value={tagNumber}
                          onChange={(event) =>
                            setTagNumber(event.target.value)
                          }
                          placeholder="Enter your Tag Number"
                          autoComplete="off"
                          required
                          disabled={loading}
                          className="w-full rounded-xl border border-white/10 bg-black/40 px-5 py-4 text-white outline-none transition placeholder:text-white/30 focus:border-emerald-500 disabled:opacity-50"
                        />

                        <input
                          type="text"
                          value={activationCode}
                          onChange={(event) =>
                            setActivationCode(
                              event.target.value.toUpperCase()
                            )
                          }
                          placeholder="Enter your Activation Code"
                          autoComplete="off"
                          required
                          disabled={loading}
                          className="w-full rounded-xl border border-white/10 bg-black/40 px-5 py-4 text-white outline-none transition placeholder:text-white/30 focus:border-emerald-500 disabled:opacity-50"
                        />

                        <input
                          type="password"
                          inputMode="numeric"
                          pattern="[0-9]{6}"
                          maxLength={6}
                          value={newPin}
                          onChange={(event) =>
                            setNewPin(
                              event.target.value
                                .replace(/\D/g, "")
                                .slice(0, 6)
                            )
                          }
                          placeholder="Create 6-digit PIN"
                          autoComplete="new-password"
                          required
                          disabled={loading}
                          className="w-full rounded-xl border border-white/10 bg-black/40 px-5 py-4 tracking-[0.35em] text-white outline-none transition placeholder:tracking-normal placeholder:text-white/30 focus:border-emerald-500 disabled:opacity-50"
                        />

                        <input
                          type="password"
                          inputMode="numeric"
                          pattern="[0-9]{6}"
                          maxLength={6}
                          value={confirmPin}
                          onChange={(event) =>
                            setConfirmPin(
                              event.target.value
                                .replace(/\D/g, "")
                                .slice(0, 6)
                            )
                          }
                          placeholder="Confirm 6-digit PIN"
                          autoComplete="new-password"
                          required
                          disabled={loading}
                          className="w-full rounded-xl border border-white/10 bg-black/40 px-5 py-4 tracking-[0.35em] text-white outline-none transition placeholder:tracking-normal placeholder:text-white/30 focus:border-emerald-500 disabled:opacity-50"
                        />

                        {message && (
                          <p
                            role="alert"
                            className={`text-sm leading-relaxed ${
                              messageType === "success"
                                ? "text-emerald-400"
                                : "text-red-400"
                            }`}
                          >
                            {message}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full rounded-xl bg-emerald-500 px-5 py-4 font-bold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {loading ? "Activating..." : "Create PIN"}
                        </button>
                      </form>

                      <div className="mt-6 border-t border-white/10 pt-5 text-center">
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => changeLoginMode("login")}
                          className="text-sm font-bold text-emerald-400 transition hover:text-emerald-300 disabled:opacity-50"
                        >
                          Back to Student Login
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div>
                  {/* Logged-in student */}
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-white/40">
                        Logged in as
                      </p>

                      <p className="mt-1 font-bold text-emerald-400">
                        {activeTag}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-lg border border-white/10 px-4 py-2 text-xs font-semibold text-white/60 transition hover:border-red-400/40 hover:text-red-400"
                    >
                      Logout
                    </button>
                  </div>

                  {/* Question */}
                  <div className="mb-7 rounded-2xl bg-black/30 p-5 sm:p-7">
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
                      Today&apos;s Question
                    </p>

                    <h2 className="font-[family-name:var(--font-manjari)] text-xl font-bold leading-relaxed sm:text-2xl">
                      {quiz.question}
                    </h2>
                  </div>

                  {/* Countdown */}
                  {quizStatus?.status === "PUBLISHED" &&
                    !quizStatus.has_submitted && (
                      <div
                        className={`mb-6 rounded-2xl border p-5 text-center ${
                          timeExpired
                            ? "border-red-500/30 bg-red-500/10"
                            : remainingSeconds !== null &&
                                remainingSeconds <= 10
                              ? "border-amber-500/30 bg-amber-500/10"
                              : "border-emerald-500/20 bg-emerald-500/10"
                        }`}
                      >
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/50">
                          Time Remaining
                        </p>

                        <p
                          className={`mt-2 font-mono text-5xl font-bold tabular-nums ${
                            timeExpired
                              ? "text-red-400"
                              : remainingSeconds !== null &&
                                  remainingSeconds <= 10
                                ? "text-amber-400"
                                : "text-emerald-400"
                          }`}
                        >
                          {remainingSeconds === null
                            ? "--:--"
                            : formatTime(remainingSeconds)}
                        </p>

                        <p className="mt-2 text-xs text-white/50">
                          You have 30 seconds to submit your answer.
                        </p>
                      </div>
                    )}

                  {/* Submitted answer */}
                  {quizStatus?.has_submitted &&
                  quizStatus.status !== "CLOSED" ? (
                    <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-6">
                      <div className="mb-3 text-3xl">✓</div>

                      <h3 className="font-[family-name:var(--font-anek-malayalam)] text-xl font-bold text-emerald-400">
                        Answer Submitted!
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-white/60">
                        Your answer has been recorded.
                        The correct answer and Daily Leaderboard will be available after the quiz is closed.
                      </p>
                    </div>
                  ) : quizStatus?.status === "CLOSED" ? (
                    /* Closed quiz results */
                    <div className="space-y-6">
                      <div className="rounded-2xl border border-white/10 bg-black/30 p-6">
                        <h3 className="font-[family-name:var(--font-anek-malayalam)] text-xl font-bold">
                          Quiz Closed
                        </h3>

                        {quizStatus.has_submitted ? (
                          <>
                            <p className="mt-3 text-white/60">
                              Your answer:
                            </p>

                            <p className="mt-1 font-[family-name:var(--font-manjari)] font-bold">
                              {quiz.options[
                                quizStatus.selected_option ?? -1
                              ] ?? "Not available"}
                            </p>

                            <p className="mt-4 text-lg font-bold">
                              {quizStatus.is_correct
                                ? "Correct Answer!"
                                : "Incorrect Answer"}
                            </p>

                            <p className="mt-2 text-emerald-400">
                              Points: {quizStatus.points ?? 0}/10
                            </p>
                          </>
                        ) : (
                          <p className="mt-3 text-white/60">
                            You did not submit an answer for today&apos;s quiz.
                          </p>
                        )}

                        {correctOption !== null && (
                          <div className="mt-6 border-t border-white/10 pt-5">
                            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                              Correct Answer
                            </p>

                            <p className="mt-2 font-[family-name:var(--font-manjari)] text-lg font-bold">
                              {quiz.options[correctOption] ??
                                "Answer unavailable"}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                        <h3 className="font-[family-name:var(--font-anek-malayalam)] text-2xl font-bold">
                          Daily Leaderboard
                        </h3>

                        {leaderboard.length === 0 ? (
                          <p className="mt-5 text-sm text-white/50">
                            No submissions yet.
                          </p>
                        ) : (
                          <div className="mt-5 space-y-3">
                            {leaderboard.map((entry, index) => (
                              <div
                                key={entry.tag_number}
                                className="flex items-center justify-between gap-3 rounded-xl bg-black/30 px-4 py-4"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-bold">
                                    {index + 1}
                                  </span>

                                  <div className="min-w-0">
                                    <p className="truncate font-semibold">
                                      {entry.full_name}
                                    </p>

                                    <p className="text-xs text-white/40">
                                      {entry.tag_number}
                                    </p>
                                  </div>
                                </div>

                                <p className="shrink-0 font-bold text-emerald-400">
                                  {entry.points} pts
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : timeExpired ? (
                    /* Time expired: no automatic submission */
                    <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
                      <div className="mb-3 text-4xl">⏱</div>

                      <h3 className="font-[family-name:var(--font-anek-malayalam)] text-2xl font-bold text-red-400">
                        TIME EXPIRED
                      </h3>

                      <p className="mt-2 text-sm font-semibold uppercase tracking-wider text-red-300">
                        Quiz Locked
                      </p>

                      <p className="mt-4 text-sm leading-relaxed text-white/60">
                        Your 30-second time limit has ended.
                        No answer was submitted and no points were awarded.
                      </p>
                    </div>
                  ) : (
                    /* Active question */
                    <div>
                      <p className="mb-4 text-sm font-semibold text-white/60">
                        Choose the correct answer:
                      </p>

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
                            className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              selectedOption === index
                                ? "border-emerald-500 bg-emerald-500/10"
                                : "border-white/10 bg-black/20 hover:border-white/30"
                            }`}
                          >
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                                selectedOption === index
                                  ? "bg-emerald-500 text-black"
                                  : "bg-white/10 text-white/60"
                              }`}
                            >
                              {String.fromCharCode(65 + index)}
                            </span>

                            <span className="font-[family-name:var(--font-manjari)] text-lg font-semibold">
                              {option}
                            </span>
                          </button>
                        ))}
                      </div>

                      {message && (
                        <p
                          role="alert"
                          className={`mt-4 text-sm ${
                            messageType === "success"
                              ? "text-emerald-400"
                              : "text-red-400"
                          }`}
                        >
                          {message}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={
                          selectedOption === null ||
                          submitting ||
                          remainingSeconds === null ||
                          remainingSeconds <= 0
                        }
                        className="mt-7 w-full rounded-xl bg-emerald-500 px-5 py-4 font-bold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {submitting ? "Submitting..." : "Submit Answer"}
                      </button>

                      <p className="mt-4 text-center text-xs leading-relaxed text-white/40">
                        You can submit only once. Your answer cannot be changed after submission.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Points information */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-center">
                <p className="text-2xl font-bold text-emerald-400">
                  +10
                </p>

                <p className="mt-1 text-xs text-white/50">
                  Correct Answer
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-center">
                <p className="text-2xl font-bold">0</p>

                <p className="mt-1 text-xs text-white/50">
                  Wrong Answer
                </p>
              </div>
            </div>
          </div>
        )}

        <p className="mt-10 text-center text-xs text-white/30">
          WAQOOLU | SAFA ARTS FEST 2K27
        </p>
      </div>
    </main>
  );
}
