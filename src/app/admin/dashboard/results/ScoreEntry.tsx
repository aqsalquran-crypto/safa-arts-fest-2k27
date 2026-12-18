
"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { createBrowserClient } from "@supabase/ssr";

type Competition = {
  id: string;
  name: string;
  competition_type: "INDIVIDUAL" | "GROUP";
  competition_section: string;
  category_ids: string[];
  category_names: string[];
};

type Participant = {
  id: string;
  full_name: string;
  tag_number: string;
  category_id: string;
  competition_id: string;
};

type CompetitionGroup = {
  id: string;
  group_name: string;
  competition_id: string;
};

type Props = {
  competitions: Competition[];
  participants: Participant[];
  groups: CompetitionGroup[];
};

type PodiumEntry = {
  targetId: string;
  grade: string;
  points: string;
};

type Podium = PodiumEntry[][];

type GradeEntry = {
  targetId: string;
  grade: string;
  points: string;
};

const competitionSections = [
  { value: "STAGE", label: "STAGE" },
  { value: "OFF_STAGE", label: "OFF STAGE" },
  { value: "SPORTS", label: "SPORTS" },
];

const placeLabels = ["1st Place", "2nd Place", "3rd Place"];
const defaultPoints = ["10", "8", "6"];

function createInitialPodium(): Podium {
  return defaultPoints.map((points) => [
    { targetId: "", grade: "", points },
  ]);
}

function createEmptyEntry(points: string): PodiumEntry {
  return { targetId: "", grade: "", points };
}

function createInitialGradeEntries(): GradeEntry[] {
  return [{ targetId: "", grade: "", points: "" }];
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;

  if (typeof error === "object" && error !== null) {
    const item = error as {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
    };

    const parts = [
      item.message,
      item.details,
      item.hint,
      item.code ? `Code: ${item.code}` : undefined,
    ].filter(Boolean);

    if (parts.length > 0) return parts.join(" | ");

    return JSON.stringify(error);
  }

  return String(error);
}

export default function ScoreEntry({
  competitions,
  participants,
  groups,
}: Props) {
  const [competitionId, setCompetitionId] = useState("");
  const [podium, setPodium] = useState<Podium>(
    createInitialPodium()
  );
  const [gradeEntries, setGradeEntries] = useState<GradeEntry[]>(
    createInitialGradeEntries()
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );

  const competition = competitions.find(
    (item) => item.id === competitionId
  );

  const availableParticipants = useMemo(() => {
    if (!competition) return [];

    return participants.filter(
      (participant) =>
        participant.competition_id === competition.id
    );
  }, [participants, competition]);

  const availableGroups = useMemo(
    () =>
      groups.filter(
        (group) => group.competition_id === competitionId
      ),
    [groups, competitionId]
  );

  const availableTargets =
    competition?.competition_type === "INDIVIDUAL"
      ? availableParticipants
      : availableGroups;

  function updatePodium(
    placeIndex: number,
    entryIndex: number,
    field: keyof PodiumEntry,
    value: string
  ) {
    setPodium((previous) =>
      previous.map((entries, pIndex) =>
        pIndex === placeIndex
          ? entries.map((entry, eIndex) =>
              eIndex === entryIndex
                ? { ...entry, [field]: value }
                : entry
            )
          : entries
      )
    );
  }

  function addWinner(placeIndex: number) {
    setPodium((previous) =>
      previous.map((entries, index) =>
        index === placeIndex
          ? [
              ...entries,
              createEmptyEntry(defaultPoints[placeIndex]),
            ]
          : entries
      )
    );
  }

  function removeWinner(placeIndex: number, entryIndex: number) {
    setPodium((previous) =>
      previous.map((entries, index) =>
        index === placeIndex && entries.length > 1
          ? entries.filter((_, i) => i !== entryIndex)
          : entries
      )
    );
  }

  function updateGradeEntry(
    index: number,
    field: keyof GradeEntry,
    value: string
  ) {
    setGradeEntries((previous) =>
      previous.map((entry, i) =>
        i === index ? { ...entry, [field]: value } : entry
      )
    );
  }

  function addGradeEntry() {
    setGradeEntries((previous) => [
      ...previous,
      { targetId: "", grade: "", points: "" },
    ]);
  }

  function removeGradeEntry(index: number) {
    setGradeEntries((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  function resetEntries() {
    setPodium(createInitialPodium());
    setGradeEntries(createInitialGradeEntries());
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!competition) {
      setMessageType("error");
      setMessage("Please select a competition.");
      return;
    }

    if (podium.some((entries) => entries.length === 0)) {
      setMessageType("error");
      setMessage("Please add at least one winner for every position.");
      return;
    }

    const podiumItems = podium.flat();

    if (podiumItems.some((item) => !item.targetId)) {
      setMessageType("error");
      setMessage("Please select a participant/group for every winner.");
      return;
    }

    for (const item of podiumItems) {
      if (
        item.points.trim() === "" ||
        !Number.isFinite(Number(item.points)) ||
        Number(item.points) < 0
      ) {
        setMessageType("error");
        setMessage(
          "Please enter valid points (0 or above) for all podium winners."
        );
        return;
      }
    }

    // Ignore completely empty Grade Entry rows.
    const validGradeEntries = gradeEntries.filter(
      (item) =>
        item.targetId.trim() !== "" ||
        item.grade.trim() !== "" ||
        item.points.trim() !== ""
    );

    // A Grade Entry must have a target and a grade.
    for (const item of validGradeEntries) {
      if (!item.targetId) {
        setMessageType("error");
        setMessage(
          "Please select a participant/group for every Grade Entry."
        );
        return;
      }

      if (!item.grade) {
        setMessageType("error");
        setMessage(
          "Please select a grade for every Grade Entry."
        );
        return;
      }

      if (
        item.points.trim() !== "" &&
        (!Number.isFinite(Number(item.points)) ||
          Number(item.points) < 0)
      ) {
        setMessageType("error");
        setMessageType("error");
        setMessage(
          "Please enter valid Grade Entry points (0 or above)."
        );
        return;
      }
    }

    // Prevent the same participant/group from being entered twice.
    const allTargetIds = [
      ...podiumItems.map((item) => item.targetId),
      ...validGradeEntries.map((item) => item.targetId),
    ];

    if (new Set(allTargetIds).size !== allTargetIds.length) {
      setMessageType("error");
      setMessage(
        "The same participant/group cannot be entered in both Podium and Grade Entry."
      );
      return;
    }

    setSaving(true);
    setMessage("");

    let currentStep = "Connecting to Supabase";

    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );

      currentStep = "Finding existing draft result";

      const { data: existingSet, error: findError } = await supabase
        .from("result_sets")
        .select("id")
        .eq("competition_id", competitionId)
        .eq("status", "DRAFT")
        .limit(1)
        .maybeSingle();

      if (findError) throw findError;

      let resultSetId = existingSet?.id;

      if (!resultSetId) {
        currentStep = "Creating draft result";

        const { data: newSet, error: createError } = await supabase
          .from("result_sets")
          .insert({
            competition_id: competitionId,
            status: "DRAFT",
          })
          .select("id")
          .single();

        if (createError) throw createError;

        if (!newSet?.id) {
          throw new Error(
            "Draft result was created without returning an ID."
          );
        }

        resultSetId = newSet.id;
      }

      const isIndividual =
        competition.competition_type === "INDIVIDUAL";

      async function saveEntry(
        targetId: string,
        position: number | null,
        grade: string | null,
        points: number
      ) {
        const entry = {
          result_set_id: resultSetId,
          participant_id: isIndividual ? targetId : null,
          group_id: isIndividual ? null : targetId,
          position,
          grade,
          points,
        };

        let existingEntryQuery = supabase
          .from("result_entries")
          .select("id")
          .eq("result_set_id", resultSetId);

        if (isIndividual) {
          existingEntryQuery = existingEntryQuery.eq(
            "participant_id",
            targetId
          );
        } else {
          existingEntryQuery = existingEntryQuery.eq(
            "group_id",
            targetId
          );
        }

        const {
          data: existingEntry,
          error: existingEntryError,
        } = await existingEntryQuery.maybeSingle();

        if (existingEntryError) throw existingEntryError;

        if (existingEntry?.id) {
          const { error: updateError } = await supabase
            .from("result_entries")
            .update(entry)
            .eq("id", existingEntry.id);

          if (updateError) throw updateError;
        } else {
          const { error: insertError } = await supabase
            .from("result_entries")
            .insert(entry);

          if (insertError) throw insertError;
        }
      }

      currentStep = "Saving podium results";

      for (
        let placeIndex = 0;
        placeIndex < podium.length;
        placeIndex++
      ) {
        for (const item of podium[placeIndex]) {
          await saveEntry(
            item.targetId,
            placeIndex + 1,
            item.grade || null,
            Number(item.points)
          );
        }
      }

      currentStep = "Saving Grade Entries";

      for (const item of validGradeEntries) {
        await saveEntry(
          item.targetId,
          null,
          item.grade,
          item.points.trim() === "" ? 0 : Number(item.points)
        );
      }

      setMessageType("success");
      setMessage(
        "Podium results and Grade Entries saved successfully!"
      );

      resetEntries();
    } catch (error: unknown) {
      console.error("RESULT SAVE ERROR:", error);
      console.error("FAILED STEP:", currentStep);

      setMessageType("error");
      setMessage(
        `Failed at: ${currentStep}. ${getErrorMessage(error)}`
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Competition
        </label>

        <select
          value={competitionId}
          onChange={(e) => {
            setCompetitionId(e.target.value);
            resetEntries();
            setMessage("");
          }}
          required
          className="w-full rounded-lg border border-white/10 bg-[#171717] p-3 text-white"
        >
          <option value="">Select competition</option>

          {competitionSections.map((section) => {
            const sectionCompetitions = competitions.filter(
              (item) =>
                item.competition_section === section.value
            );

            if (sectionCompetitions.length === 0) return null;

            return (
              <optgroup key={section.value} label={section.label}>
                {sectionCompetitions.map((item) => {
                  const categoryLabel =
                    item.category_names.length > 0
                      ? item.category_names.join(", ").toUpperCase()
                      : "CATEGORY NOT ASSIGNED";

                  return (
                    <option key={item.id} value={item.id}>
                      {item.name} — {categoryLabel}
                    </option>
                  );
                })}
              </optgroup>
            );
          })}

          {competitions.some(
            (item) =>
              !competitionSections.some(
                (section) =>
                  section.value === item.competition_section
              )
          ) && (
            <optgroup label="OTHER">
              {competitions
                .filter(
                  (item) =>
                    !competitionSections.some(
                      (section) =>
                        section.value === item.competition_section
                    )
                )
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} —{" "}
                    {item.category_names.length > 0
                      ? item.category_names.join(", ").toUpperCase()
                      : "CATEGORY NOT ASSIGNED"}
                  </option>
                ))}
            </optgroup>
          )}
        </select>
      </div>

      {competition && (
        <>
          <div className="rounded-lg border border-white/10 bg-[#171717] p-4">
            <p className="text-sm font-semibold text-gray-200">
              {competition.name}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              {competition.competition_type === "INDIVIDUAL"
                ? "Select participants for each position and Grade Entry."
                : "Select groups for each position and Grade Entry."}
            </p>
          </div>

          {/* PODIUM RESULTS */}
          <div className="space-y-3">
            <div>
              <h2 className="text-lg font-bold text-white">
                Podium Results
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Only 1st, 2nd and 3rd positions are included in the public
                Result Page.
              </p>
            </div>

            {podium.map((entries, placeIndex) => (
              <div
                key={placeIndex}
                className="space-y-4 rounded-xl border border-white/10 bg-[#202020] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-bold text-white">
                    {placeLabels[placeIndex]}
                  </h3>

                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-gray-300">
                    {entries.length}{" "}
                    {entries.length === 1 ? "Winner" : "Winners"}
                  </span>
                </div>

                {entries.map((entry, entryIndex) => (
                  <div
                    key={entryIndex}
                    className="space-y-4 rounded-lg border border-white/10 bg-[#171717] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-200">
                        Winner {entryIndex + 1}
                      </p>

                      {entries.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            removeWinner(placeIndex, entryIndex)
                          }
                          className="text-xs font-medium text-red-400 hover:text-red-300"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-gray-300">
                        {competition.competition_type === "INDIVIDUAL"
                          ? "Participant"
                          : "Group"}
                      </label>

                      <select
                        value={entry.targetId}
                        onChange={(e) =>
                          updatePodium(
                            placeIndex,
                            entryIndex,
                            "targetId",
                            e.target.value
                          )
                        }
                        required
                        className="w-full rounded-lg border border-white/10 bg-[#202020] p-3 text-white"
                      >
                        <option value="">Select</option>

                        {availableTargets.map((item) => (
                          <option key={item.id} value={item.id}>
                            {"full_name" in item
                              ? `${item.full_name} (Tag: ${item.tag_number})`
                              : item.group_name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm text-gray-300">
                          Grade (Optional)
                        </label>

                        <select
                          value={entry.grade}
                          onChange={(e) =>
                            updatePodium(
                              placeIndex,
                              entryIndex,
                              "grade",
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border border-white/10 bg-[#202020] p-3 text-white"
                        >
                          <option value="">No Grade</option>
                          <option value="A">A Grade</option>
                          <option value="B">B Grade</option>
                          <option value="C">C Grade</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm text-gray-300">
                          Points
                        </label>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={entry.points}
                          onChange={(e) =>
                            updatePodium(
                              placeIndex,
                              entryIndex,
                              "points",
                              e.target.value
                            )
                          }
                          required
                          placeholder="Enter points"
                          className="w-full rounded-lg border border-white/10 bg-[#202020] p-3 text-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => addWinner(placeIndex)}
                  className="w-full rounded-lg border border-dashed border-green-500/50 px-4 py-3 text-sm font-semibold text-green-400 transition hover:border-green-400 hover:bg-green-500/10"
                >
                  + Add Another {placeLabels[placeIndex]} Winner
                </button>
              </div>
            ))}
          </div>

          {/* GRADE ENTRIES */}
          <div className="space-y-4 rounded-xl border border-blue-500/30 bg-[#202020] p-4">
            <div>
              <h2 className="text-lg font-bold text-white">
                Grade Entry
              </h2>
              <p className="mt-1 text-xs leading-5 text-gray-400">
                Add grades for participants/groups who did not receive
                1st, 2nd or 3rd position. Points are optional.
              </p>
            </div>

            {gradeEntries.map((entry, index) => (
              <div
                key={index}
                className="space-y-4 rounded-lg border border-white/10 bg-[#171717] p-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-200">
                    Grade Entry {index + 1}
                  </p>

                  {gradeEntries.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeGradeEntry(index)}
                      className="text-xs font-medium text-red-400 hover:text-red-300"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    {competition.competition_type === "INDIVIDUAL"
                      ? "Participant"
                      : "Group"}
                  </label>

                  <select
                    value={entry.targetId}
                    onChange={(e) =>
                      updateGradeEntry(
                        index,
                        "targetId",
                        e.target.value
                      )
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#202020] p-3 text-white"
                  >
                    <option value="">Select</option>

                    {availableTargets.map((item) => (
                      <option key={item.id} value={item.id}>
                        {"full_name" in item
                          ? `${item.full_name} (Tag: ${item.tag_number})`
                          : item.group_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Grade
                    </label>

                    <select
                      value={entry.grade}
                      onChange={(e) =>
                        updateGradeEntry(
                          index,
                          "grade",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#202020] p-3 text-white"
                    >
                      <option value="">Select Grade</option>
                      <option value="A">A Grade</option>
                      <option value="B">B Grade</option>
                      <option value="C">C Grade</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Points (Optional)
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={entry.points}
                      onChange={(e) =>
                        updateGradeEntry(
                          index,
                          "points",
                          e.target.value
                        )
                      }
                      placeholder="Leave empty for 0"
                      className="w-full rounded-lg border border-white/10 bg-[#202020] p-3 text-white"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addGradeEntry}
              className="w-full rounded-lg border border-dashed border-blue-500/50 px-4 py-3 text-sm font-semibold text-blue-400 transition hover:border-blue-400 hover:bg-blue-500/10"
            >
              + Add Another Grade Entry
            </button>
          </div>
        </>
      )}

      <button
        type="submit"
        disabled={saving || !competition}
        className="w-full rounded-lg bg-green-500 px-6 py-3 font-semibold text-black hover:bg-green-400 disabled:opacity-50"
      >
        {saving ? "Saving Results..." : "Save All Results"}
      </button>

      {message && (
        <p
          className={`break-words text-sm ${
            messageType === "success"
              ? "text-green-400"
              : "text-red-400"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
