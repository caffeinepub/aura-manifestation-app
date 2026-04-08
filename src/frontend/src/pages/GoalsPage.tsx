import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useActor } from "@caffeineai/core-infrastructure";
import {
  BookOpen,
  CheckCircle,
  Clock,
  Edit2,
  Flame,
  Loader2,
  Plus,
  Sparkles,
  Star,
  Target,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { PageRoute } from "../App";
import { GoalType } from "../backend";
import { ExternalBlob, createActor } from "../backend";
import {
  type LifeGoal,
  type LocalGoal,
  type LocalLifeGoal,
  getLocalGoals,
  getLocalLifeGoals,
  markLocalLifeGoalSynced,
  saveLocalGoal,
  saveLocalLifeGoal,
  useAddGoal,
  useAddLifeGoal,
  useDeleteLifeGoal,
  useFetchAiPlan,
  useGetAiTipsForGoal,
  useGetGoalsByType,
  useGetLifeGoals,
  useUpdateGoal,
  useUpdateLifeGoalEvidence,
  useUpdateLifeGoalPlan,
} from "../hooks/useQueries";

// ─── Types ───────────────────────────────────────────────────────────────────

type TabKey = "short-term" | "daily" | "long-term";

interface GoalItem {
  id: bigint;
  text: string;
  position: bigint;
  goalType: GoalType;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function descriptiveError(err: unknown, fallback: string): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (
    msg.includes("Actor") ||
    msg.includes("fetch") ||
    msg.includes("network")
  ) {
    return `${fallback} The app is still connecting — please wait a moment and try again.`;
  }
  return fallback;
}

function tabToGoalType(tab: TabKey): GoalType {
  if (tab === "short-term") return GoalType.shortTerm;
  if (tab === "daily") return GoalType.daily;
  return GoalType.longTerm;
}

function getTabFromUrl(): TabKey {
  const params = new URLSearchParams(window.location.search);
  const tab = params.get("tab");
  if (tab === "short-term" || tab === "daily" || tab === "long-term")
    return tab;
  return "short-term";
}

function setTabInUrl(tab: TabKey) {
  const url = new URL(window.location.href);
  url.searchParams.set("tab", tab);
  window.history.replaceState(null, "", url.toString());
}

// ─── Tab pill styles ──────────────────────────────────────────────────────────

const tabIcons: Record<TabKey, React.ReactNode> = {
  "short-term": <Clock className="w-3.5 h-3.5" />,
  daily: <Flame className="w-3.5 h-3.5" />,
  "long-term": <Star className="w-3.5 h-3.5" />,
};

const tabLabels: Record<TabKey, string> = {
  "short-term": "Short-Term",
  daily: "Daily",
  "long-term": "Long-Term",
};

const emptyMessages: Record<TabKey, string> = {
  "short-term": "No short-term goals yet — add one above!",
  daily: "No daily goals yet — write today's intention!",
  "long-term": "No long-term goals yet — dream big!",
};

// ─── GoalCard ────────────────────────────────────────────────────────────────

interface GoalCardProps {
  goal: GoalItem;
  tab: TabKey;
}

function GoalCard({ goal, tab }: GoalCardProps) {
  const [editMode, setEditMode] = useState(false);
  const [editText, setEditText] = useState(goal.text);
  const [tips, setTips] = useState<string | null>(null);
  const [showTips, setShowTips] = useState(false);

  const updateGoal = useUpdateGoal();
  const getAiTips = useGetAiTipsForGoal();

  const handleEdit = async () => {
    if (!editText.trim()) return;
    try {
      await updateGoal.mutateAsync({ id: goal.id, text: editText.trim() });
      setEditMode(false);
      toast.success("Goal updated ✨");
    } catch (err) {
      toast.error(
        descriptiveError(err, "Could not update goal. Please try again."),
      );
    }
  };

  const handleGetTips = async () => {
    try {
      const result = await getAiTips.mutateAsync({
        goalText: goal.text,
        goalType: tabToGoalType(tab),
      });
      setTips(result);
      setShowTips(true);
    } catch (err) {
      toast.error(
        descriptiveError(err, "Could not load tips. Please try again."),
      );
    }
  };

  const tipLines = tips ? tips.split("\n").filter((l) => l.trim()) : [];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="aura-card p-5 relative"
    >
      {/* Edit / Delete controls */}
      <div className="absolute top-3.5 right-3.5 flex gap-1.5">
        <button
          type="button"
          data-ocid={`goal_card.edit_${goal.id}`}
          onClick={() => {
            setEditText(goal.text);
            setEditMode((v) => !v);
          }}
          className="w-7 h-7 rounded-full flex items-center justify-center transition-colors"
          style={{
            background: "var(--neu-bg)",
            boxShadow:
              "3px 3px 6px rgba(163,177,198,0.5), -3px -3px 6px rgba(255,255,255,0.8)",
            color: "var(--neu-text-secondary)",
          }}
          aria-label="Edit goal"
        >
          {editMode ? (
            <X className="w-3.5 h-3.5" />
          ) : (
            <Edit2 className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Goal text or edit input */}
      {editMode ? (
        <div className="flex flex-col gap-2 pr-16">
          <Input
            data-ocid={`goal_card.edit_input_${goal.id}`}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleEdit()}
            className="rounded-xl text-sm"
            autoFocus
          />
          <div className="flex gap-2">
            <Button
              data-ocid={`goal_card.save_edit_${goal.id}`}
              size="sm"
              onClick={handleEdit}
              disabled={updateGoal.isPending}
              className="btn-pill gap-1.5 text-white"
              style={{
                background: "linear-gradient(135deg, #7EB6E8, #9B8FE8)",
              }}
            >
              {updateGoal.isPending ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <CheckCircle className="w-3 h-3" />
              )}
              Save
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setEditMode(false)}
              className="btn-pill"
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 pr-14">
          <span
            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
            style={{ background: "linear-gradient(135deg, #7EB6E8, #9B8FE8)" }}
          >
            <Target className="w-3 h-3 text-white" />
          </span>
          <p className="font-semibold text-foreground text-sm leading-snug">
            {goal.text}
          </p>
        </div>
      )}

      {/* AI Tips button */}
      {!editMode && (
        <div className="mt-4 ml-9">
          <button
            type="button"
            data-ocid={`goal_card.ai_tips_${goal.id}`}
            onClick={handleGetTips}
            disabled={getAiTips.isPending}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-all"
            style={{
              background: "var(--neu-bg)",
              boxShadow:
                "3px 3px 8px rgba(163,177,198,0.5), -3px -3px 8px rgba(255,255,255,0.8)",
              color: "var(--neu-active)",
            }}
          >
            {getAiTips.isPending ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" /> Loading tips...
              </>
            ) : (
              <>
                <Sparkles className="w-3 h-3" />{" "}
                {tips ? "Refresh AI Tips" : "Get AI Tips"}
              </>
            )}
          </button>

          <AnimatePresence>
            {showTips && tipLines.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-3 rounded-2xl p-4 border"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(126,182,232,0.08), rgba(155,143,232,0.08))",
                  borderColor: "rgba(126,182,232,0.25)",
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <p
                    className="text-xs font-bold uppercase tracking-wide flex items-center gap-1.5"
                    style={{ color: "var(--neu-active)" }}
                  >
                    <Sparkles className="w-3 h-3" /> AI Tips
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowTips(false)}
                    className="w-5 h-5 rounded-full flex items-center justify-center hover:opacity-70"
                    style={{ color: "var(--neu-text-secondary)" }}
                    aria-label="Close tips"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
                <ol className="flex flex-col gap-2">
                  {tipLines.map((line, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: AI tips are ordered text lines with no stable ID
                    <li key={`tip-${i}`} className="flex items-start gap-2.5">
                      <span
                        className="w-5 h-5 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          background:
                            "linear-gradient(135deg, #7EB6E8, #9B8FE8)",
                        }}
                      >
                        {i + 1}
                      </span>
                      <span className="text-sm text-foreground/80 leading-relaxed">
                        {line.replace(/^\d+\.?\s*/, "")}
                      </span>
                    </li>
                  ))}
                </ol>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}

// ─── AddGoalForm ─────────────────────────────────────────────────────────────

interface AddGoalFormProps {
  tab: TabKey;
  onLocalGoalAdded?: (goal: LocalGoal) => void;
}

function AddGoalForm({ tab, onLocalGoalAdded }: AddGoalFormProps) {
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const { actor, isFetching } = useActor(createActor);
  const isConnected = !!actor && !isFetching;
  const addGoal = useAddGoal();

  const handleSubmit = async () => {
    const trimmed = text.trim();
    if (!trimmed) {
      toast.error("Please enter a goal first.");
      return;
    }

    setSaving(true);
    setText(""); // Clear input immediately for instant feedback

    // Always save to localStorage first — data is never lost
    const localGoal = saveLocalGoal(trimmed, tab);
    if (onLocalGoalAdded) onLocalGoalAdded(localGoal);

    if (!isConnected) {
      // Actor still initializing — data is safe in localStorage
      toast.success("Goal saved locally! Will sync to cloud when ready ✨");
      setSaving(false);
      return;
    }

    // Try to save to backend (non-blocking)
    try {
      await addGoal.mutateAsync({
        text: trimmed,
        goalType: tabToGoalType(tab),
      });
      toast.success("Goal saved to cloud ✨");
    } catch (err) {
      // localStorage already has the goal — user won't lose data
      console.error("[AddGoalForm] backend save failed:", err);
      toast.success("Goal saved locally! Will sync to cloud automatically ✨");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="aura-card p-4 flex gap-3 items-center"
      data-ocid="goals.add_form"
    >
      <Input
        data-ocid="goals.add_input"
        placeholder={`Add a ${tabLabels[tab].toLowerCase()} goal...`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        className="flex-1 rounded-xl text-sm"
      />
      <button
        type="button"
        data-ocid="goals.add_button"
        onClick={handleSubmit}
        disabled={saving}
        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white transition-all disabled:opacity-50"
        style={{
          background: "linear-gradient(135deg, #7EB6E8, #9B8FE8)",
          boxShadow:
            "4px 4px 8px rgba(163,177,198,0.5), -4px -4px 8px rgba(255,255,255,0.8)",
        }}
        aria-label="Add goal"
      >
        {saving ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Plus className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}

// ─── GoalsList ───────────────────────────────────────────────────────────────

interface GoalsListProps {
  tab: TabKey;
  pendingLocalGoals?: LocalGoal[];
}

function GoalsList({ tab, pendingLocalGoals = [] }: GoalsListProps) {
  const goalType = tabToGoalType(tab);
  const { data: goals = [], isLoading, isError } = useGetGoalsByType(goalType);
  const sorted = [...goals].sort(
    (a, b) => Number(a.position) - Number(b.position),
  );

  // Merge: show backend goals + any local-only unsynced goals for this tab
  const localOnlyGoals = pendingLocalGoals.filter(
    (lg) => !lg.synced && lg.goalType === tab,
  );

  if (isLoading && sorted.length === 0 && localOnlyGoals.length === 0) {
    return (
      <div data-ocid="goals.loading" className="aura-card p-10 text-center">
        <Loader2
          className="w-7 h-7 mx-auto mb-3 animate-spin"
          style={{ color: "var(--neu-active)" }}
        />
        <p className="text-sm" style={{ color: "var(--neu-text-secondary)" }}>
          Connecting to cloud...
        </p>
      </div>
    );
  }

  if (isError && sorted.length === 0 && localOnlyGoals.length === 0) {
    return (
      <div data-ocid="goals.error" className="aura-card p-10 text-center">
        <p className="text-2xl mb-2">⚠️</p>
        <p className="font-semibold text-foreground mb-1">
          Cloud sync unavailable
        </p>
        <p className="text-sm" style={{ color: "var(--neu-text-secondary)" }}>
          Your goals are saved locally and will sync when the connection
          restores.
        </p>
      </div>
    );
  }

  const isEmpty = sorted.length === 0 && localOnlyGoals.length === 0;
  if (isEmpty) {
    return (
      <div data-ocid="goals.empty" className="aura-card p-12 text-center">
        <Target className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="font-semibold text-foreground text-sm">
          {emptyMessages[tab]}
        </p>
      </div>
    );
  }

  return (
    <AnimatePresence mode="popLayout">
      {sorted.map((goal) => (
        <GoalCard key={goal.id.toString()} goal={goal as GoalItem} tab={tab} />
      ))}
      {localOnlyGoals.map((lg) => (
        <motion.div
          key={lg.localId}
          layout
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className="aura-card p-5 relative"
        >
          <div className="flex items-start gap-3 pr-14">
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
              style={{
                background: "linear-gradient(135deg, #7EB6E8, #9B8FE8)",
              }}
            >
              <Target className="w-3 h-3 text-white" />
            </span>
            <p className="font-semibold text-foreground text-sm leading-snug">
              {lg.text}
            </p>
          </div>
          <p
            className="text-[10px] mt-2 ml-9"
            style={{ color: "var(--neu-text-secondary)" }}
          >
            ⏳ Saving to cloud...
          </p>
        </motion.div>
      ))}
    </AnimatePresence>
  );
}

// ─── LifeGoalCard ─────────────────────────────────────────────────────────────

interface LifeGoalCardProps {
  goal: LifeGoal;
}

function LifeGoalCard({ goal }: LifeGoalCardProps) {
  const [planText, setPlanText] = useState(goal.myPlan);
  const [evidenceText, setEvidenceText] = useState(goal.evidenceText);
  const [uploadingEvidence, setUploadingEvidence] = useState(false);
  const [showEvidence, setShowEvidence] = useState(
    !!goal.evidenceText || !!goal.evidenceImageKey,
  );
  const [showAiSteps, setShowAiSteps] = useState(!!goal.aiSteps);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const planTextareaId = `plan-${goal.id.toString()}`;

  const updatePlan = useUpdateLifeGoalPlan();
  const updateEvidence = useUpdateLifeGoalEvidence();
  const deleteGoal = useDeleteLifeGoal();
  const fetchAiPlan = useFetchAiPlan();
  const { actor } = useActor(createActor);

  const handleSavePlan = async () => {
    try {
      await updatePlan.mutateAsync({ id: goal.id, myPlan: planText });
      toast.success("Plan saved ✨");
    } catch (err) {
      toast.error(
        descriptiveError(err, "Could not save plan. Please try again."),
      );
    }
  };

  const handleSaveEvidence = async (imageKey?: string) => {
    try {
      await updateEvidence.mutateAsync({
        id: goal.id,
        evidenceText,
        evidenceImageKey: imageKey ?? goal.evidenceImageKey,
      });
      toast.success("Evidence saved ✨");
    } catch (err) {
      toast.error(
        descriptiveError(err, "Could not save evidence. Please try again."),
      );
    }
  };

  const handleEvidenceImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingEvidence(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes);
      const imageKey = blob.getDirectURL();
      if (actor) {
        await updateEvidence.mutateAsync({
          id: goal.id,
          evidenceText,
          evidenceImageKey: imageKey,
        });
        toast.success("Evidence photo saved ✨");
      } else {
        toast.error("Not connected yet. Please wait and try again.");
      }
    } catch (err) {
      toast.error(
        descriptiveError(err, "Could not upload photo. Please try again."),
      );
    } finally {
      setUploadingEvidence(false);
    }
  };

  const handleFetchAiPlan = async () => {
    try {
      await fetchAiPlan.mutateAsync({ goalId: goal.id, goalTitle: goal.title });
      setShowAiSteps(true);
      toast.success("AI plan fetched! ✨");
    } catch (err) {
      toast.error(
        descriptiveError(err, "Could not fetch AI plan. Please try again."),
      );
    }
  };

  const handleDelete = async () => {
    try {
      await deleteGoal.mutateAsync(goal.id);
      toast.success("Goal removed");
    } catch (err) {
      toast.error(
        descriptiveError(err, "Could not delete goal. Please try again."),
      );
    }
  };

  const aiStepLines = goal.aiSteps
    ? goal.aiSteps.split("\n").filter((l) => l.trim())
    : [];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35 }}
      className="aura-card p-6 relative"
    >
      <button
        type="button"
        data-ocid="life_goals.delete_button"
        onClick={handleDelete}
        disabled={deleteGoal.isPending}
        className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-colors"
        style={{
          background: "rgba(239,68,68,0.06)",
          color: "#f87171",
        }}
      >
        {deleteGoal.isPending ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Trash2 className="w-4 h-4" />
        )}
      </button>

      <div className="flex items-start gap-3 mb-5 pr-10">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
          style={{ background: "linear-gradient(135deg, #7EB6E8, #9B8FE8)" }}
        >
          <Star className="w-4 h-4 text-white" />
        </div>
        <h3 className="font-extrabold text-foreground text-lg leading-snug">
          {goal.title}
        </h3>
      </div>

      <div className="mb-4">
        <label
          htmlFor={planTextareaId}
          className="text-xs font-semibold uppercase tracking-wide mb-2 block"
          style={{ color: "var(--neu-text-secondary)" }}
        >
          My Plan
        </label>
        <Textarea
          id={planTextareaId}
          data-ocid="life_goals.textarea"
          value={planText}
          onChange={(e) => setPlanText(e.target.value)}
          placeholder="How I plan to achieve this..."
          rows={3}
          className="rounded-xl text-sm resize-none"
        />
        <Button
          data-ocid="life_goals.save_button"
          onClick={handleSavePlan}
          disabled={updatePlan.isPending}
          size="sm"
          className="mt-2 btn-pill text-white gap-2"
          style={{ background: "linear-gradient(135deg, #7EB6E8, #9B8FE8)" }}
        >
          {updatePlan.isPending ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <CheckCircle className="w-3 h-3" />
          )}
          Save Plan
        </Button>
      </div>

      <div className="mb-4">
        <Button
          data-ocid="life_goals.secondary_button"
          onClick={handleFetchAiPlan}
          disabled={fetchAiPlan.isPending}
          size="sm"
          variant="outline"
          className="btn-pill gap-2"
          style={{
            borderColor: "rgba(126,182,232,0.4)",
            color: "var(--neu-active)",
          }}
        >
          {fetchAiPlan.isPending ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin" /> Fetching plan...
            </>
          ) : (
            <>
              <Sparkles className="w-3 h-3" />{" "}
              {goal.aiSteps ? "Refresh AI Steps" : "Get AI Steps"}
            </>
          )}
        </Button>

        <AnimatePresence>
          {(showAiSteps || goal.aiSteps) && aiStepLines.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-3 rounded-2xl p-4 border"
              style={{
                background:
                  "linear-gradient(135deg, rgba(126,182,232,0.08), rgba(155,143,232,0.08))",
                borderColor: "rgba(126,182,232,0.25)",
              }}
            >
              <p
                className="text-xs font-semibold uppercase tracking-wide mb-3 flex items-center gap-1"
                style={{ color: "var(--neu-active)" }}
              >
                <Sparkles className="w-3 h-3" /> Step-by-step AI Plan
              </p>
              <ol className="flex flex-col gap-2">
                {aiStepLines.map((line, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: AI steps are ordered text lines with no stable ID
                  <li key={`step-${i}`} className="flex items-start gap-3">
                    <span
                      className="w-5 h-5 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                      style={{
                        background: "linear-gradient(135deg, #7EB6E8, #9B8FE8)",
                      }}
                    >
                      {i + 1}
                    </span>
                    <span className="text-sm text-foreground/80 leading-relaxed">
                      {line.replace(/^\d+\.?\s*/, "")}
                    </span>
                  </li>
                ))}
              </ol>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div>
        <button
          type="button"
          data-ocid="life_goals.toggle"
          onClick={() => setShowEvidence((v) => !v)}
          className="flex items-center gap-2 text-xs font-semibold transition-colors mb-2"
          style={{ color: "var(--neu-text-secondary)" }}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Evidence &amp; Proof
          <span
            className={`ml-1 transition-transform duration-200 inline-block ${showEvidence ? "rotate-90" : ""}`}
          >
            ›
          </span>
        </button>

        <AnimatePresence>
          {showEvidence && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-3"
            >
              <Textarea
                data-ocid="life_goals.textarea"
                value={evidenceText}
                onChange={(e) => setEvidenceText(e.target.value)}
                placeholder="Write about your progress, proof, or evidence..."
                rows={3}
                className="rounded-xl text-sm resize-none"
              />
              {goal.evidenceImageKey && (
                <div className="rounded-2xl overflow-hidden border border-border/30">
                  <img
                    src={goal.evidenceImageKey}
                    alt="Evidence"
                    className="w-full max-h-48 object-cover"
                  />
                </div>
              )}
              <div className="flex gap-2 flex-wrap">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleEvidenceImageUpload}
                  className="hidden"
                />
                <Button
                  data-ocid="life_goals.upload_button"
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingEvidence}
                  className="btn-pill gap-2"
                  style={{
                    borderColor: "rgba(126,182,232,0.4)",
                    color: "var(--neu-active)",
                  }}
                >
                  {uploadingEvidence ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Upload className="w-3 h-3" />
                  )}
                  {uploadingEvidence ? "Uploading..." : "Add Photo"}
                </Button>
                <Button
                  data-ocid="life_goals.save_button"
                  size="sm"
                  onClick={() => handleSaveEvidence()}
                  disabled={updateEvidence.isPending}
                  className="btn-pill text-white gap-2"
                  style={{
                    background: "linear-gradient(135deg, #7EB6E8, #9B8FE8)",
                  }}
                >
                  {updateEvidence.isPending ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <CheckCircle className="w-3 h-3" />
                  )}
                  Save Evidence
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ─── LongTermTab ─────────────────────────────────────────────────────────────

interface LongTermTabProps {
  pendingLocalGoals: LocalGoal[];
  onLocalGoalAdded: (goal: LocalGoal) => void;
  pendingLocalLifeGoals: LocalLifeGoal[];
  onLocalLifeGoalAdded: (goal: LocalLifeGoal) => void;
}

function LongTermTab({
  pendingLocalGoals,
  onLocalGoalAdded,
  pendingLocalLifeGoals,
  onLocalLifeGoalAdded,
}: LongTermTabProps) {
  const [newTitle, setNewTitle] = useState("");
  const [newPlan, setNewPlan] = useState("");
  const [saving, setSaving] = useState(false);
  const { actor, isFetching } = useActor(createActor);
  const isConnected = !!actor && !isFetching;
  const {
    data: lifeGoals = [],
    isLoading: lifeGoalsLoading,
    isError: lifeGoalsError,
  } = useGetLifeGoals();
  const addLifeGoal = useAddLifeGoal();

  const handleAddLifeGoal = async () => {
    if (!newTitle.trim()) {
      toast.error("Please enter a goal title.");
      return;
    }

    setSaving(true);
    const titleTrimmed = newTitle.trim();
    const planTrimmed = newPlan.trim();
    setNewTitle("");
    setNewPlan("");

    // Save to localStorage immediately — data is never lost
    const localGoal = saveLocalLifeGoal(titleTrimmed, planTrimmed);
    onLocalLifeGoalAdded(localGoal);

    if (!isConnected) {
      toast.success(
        "Life goal saved locally! Will sync to cloud when ready ✨",
      );
      setSaving(false);
      return;
    }

    try {
      await addLifeGoal.mutateAsync({
        title: titleTrimmed,
        myPlan: planTrimmed,
      });
      markLocalLifeGoalSynced(localGoal.localId);
      toast.success("Life goal saved to cloud ✨");
    } catch (err) {
      console.error("[LongTermTab] addLifeGoal backend failed:", err);
      toast.success(
        "Life goal saved locally! Will sync to cloud automatically ✨",
      );
    } finally {
      setSaving(false);
    }
  };

  // Local-only life goals not yet synced to backend
  const localOnlyLifeGoals = pendingLocalLifeGoals.filter((g) => !g.synced);
  // Merge backend life goals with local ones (show local at the bottom until synced)
  const allLifeGoals = [...lifeGoals];

  return (
    <div className="flex flex-col gap-4">
      {/* Long-Term goals from backend */}
      <AddGoalForm tab="long-term" onLocalGoalAdded={onLocalGoalAdded} />
      <GoalsList tab="long-term" pendingLocalGoals={pendingLocalGoals} />

      {/* Life Goals sub-section */}
      <div className="mt-2">
        <div className="flex items-center gap-2 mb-3 px-1">
          <div className="h-px flex-1 bg-border/50" />
          <span
            className="text-xs font-bold uppercase tracking-widest px-3"
            style={{ color: "var(--neu-text-secondary)" }}
          >
            ✦ Life Goals
          </span>
          <div className="h-px flex-1 bg-border/50" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="aura-card p-5 mb-4"
        >
          <div className="flex items-center gap-2 mb-4">
            <Plus className="w-4 h-4" style={{ color: "var(--neu-active)" }} />
            <h3 className="font-bold text-foreground text-sm">
              Add a Life Goal
            </h3>
          </div>
          <div className="flex flex-col gap-3">
            <Input
              data-ocid="life_goals.input"
              placeholder="My biggest dream or goal..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && !e.shiftKey && handleAddLifeGoal()
              }
              className="rounded-xl"
            />
            <Textarea
              data-ocid="life_goals.textarea"
              placeholder="How I plan to achieve this..."
              value={newPlan}
              onChange={(e) => setNewPlan(e.target.value)}
              rows={3}
              className="rounded-xl text-sm resize-none"
            />
            <Button
              data-ocid="life_goals.primary_button"
              onClick={handleAddLifeGoal}
              disabled={saving}
              className="btn-pill text-white gap-2 self-start"
              style={{
                background: "linear-gradient(135deg, #7EB6E8, #9B8FE8)",
              }}
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              {saving ? "Saving..." : "Add Life Goal"}
            </Button>
          </div>
        </motion.div>

        {lifeGoalsLoading &&
        allLifeGoals.length === 0 &&
        localOnlyLifeGoals.length === 0 ? (
          <div
            data-ocid="life_goals.loading_state"
            className="aura-card p-10 text-center"
          >
            <Loader2
              className="w-7 h-7 mx-auto mb-3 animate-spin"
              style={{ color: "var(--neu-active)" }}
            />
            <p
              className="text-sm"
              style={{ color: "var(--neu-text-secondary)" }}
            >
              Connecting to cloud...
            </p>
          </div>
        ) : lifeGoalsError &&
          allLifeGoals.length === 0 &&
          localOnlyLifeGoals.length === 0 ? (
          <div
            data-ocid="life_goals.error_state"
            className="aura-card p-10 text-center"
          >
            <p className="text-2xl mb-2">⚠️</p>
            <p className="font-semibold text-foreground mb-1">
              Cloud sync unavailable
            </p>
            <p
              className="text-sm"
              style={{ color: "var(--neu-text-secondary)" }}
            >
              Your life goals are saved locally and will sync when the
              connection restores.
            </p>
          </div>
        ) : allLifeGoals.length === 0 && localOnlyLifeGoals.length === 0 ? (
          <div
            data-ocid="life_goals.empty_state"
            className="aura-card p-12 text-center"
          >
            <Star className="w-10 h-10 mx-auto mb-4 opacity-25" />
            <p className="font-semibold text-foreground mb-1">
              Your life goals are waiting to be written
            </p>
            <p
              className="text-sm"
              style={{ color: "var(--neu-text-secondary)" }}
            >
              Add your biggest dreams — your soul's deepest callings
            </p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {allLifeGoals.map((goal) => (
              <LifeGoalCard key={goal.id.toString()} goal={goal} />
            ))}
            {localOnlyLifeGoals.map((lg) => (
              <motion.div
                key={lg.localId}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35 }}
                className="aura-card p-6 relative"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: "linear-gradient(135deg, #7EB6E8, #9B8FE8)",
                    }}
                  >
                    <Star className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="font-extrabold text-foreground text-lg leading-snug">
                    {lg.title}
                  </h3>
                </div>
                {lg.myPlan && (
                  <p
                    className="text-sm ml-11 mb-2"
                    style={{ color: "var(--neu-text-secondary)" }}
                  >
                    {lg.myPlan}
                  </p>
                )}
                <p
                  className="text-[10px] ml-11"
                  style={{ color: "var(--neu-text-secondary)" }}
                >
                  ⏳ Saving to cloud...
                </p>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

// ─── GoalsPage ────────────────────────────────────────────────────────────────

interface GoalsPageProps {
  onNavigate: (route: PageRoute) => void;
}

const TABS: TabKey[] = ["short-term", "daily", "long-term"];

export default function GoalsPage({ onNavigate: _onNavigate }: GoalsPageProps) {
  const [activeTab, setActiveTab] = useState<TabKey>(getTabFromUrl);
  // Load any unsynced local goals from localStorage on mount
  const [pendingLocalGoals, setPendingLocalGoals] = useState<LocalGoal[]>(() =>
    getLocalGoals().filter((g) => !g.synced),
  );
  const [pendingLocalLifeGoals, setPendingLocalLifeGoals] = useState<
    LocalLifeGoal[]
  >(() => getLocalLifeGoals().filter((g) => !g.synced));

  const switchTab = (tab: TabKey) => {
    setActiveTab(tab);
    setTabInUrl(tab);
  };

  const handleLocalGoalAdded = (goal: LocalGoal) => {
    setPendingLocalGoals((prev) => [...prev, goal]);
  };

  const handleLocalLifeGoalAdded = (goal: LocalLifeGoal) => {
    setPendingLocalLifeGoals((prev) => [...prev, goal]);
  };

  return (
    <div className="flex flex-col gap-5 px-4 pb-4">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex items-center gap-3 pt-2"
      >
        <div
          className="w-10 h-10 rounded-2xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #7EB6E8, #9B8FE8)" }}
        >
          <Target className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-foreground">
            My Goals &amp; Plan
          </h1>
          <p className="text-xs" style={{ color: "var(--neu-text-secondary)" }}>
            Short-term · Daily · Long-term with AI
          </p>
        </div>
      </motion.div>

      {/* Neumorphic tab pills */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="flex gap-2 p-1.5 rounded-2xl"
        style={{
          background: "var(--neu-bg)",
          boxShadow:
            "inset 4px 4px 8px rgba(163,177,198,0.45), inset -4px -4px 8px rgba(255,255,255,0.85)",
        }}
        data-ocid="goals.tab_bar"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              data-ocid={`goals.tab_${tab}`}
              onClick={() => switchTab(tab)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-all duration-200"
              style={
                isActive
                  ? {
                      background:
                        "linear-gradient(135deg, rgba(126,182,232,0.25), rgba(155,143,232,0.2))",
                      boxShadow:
                        "3px 3px 7px rgba(163,177,198,0.5), -3px -3px 7px rgba(255,255,255,0.85)",
                      color: "var(--neu-active)",
                    }
                  : {
                      background: "transparent",
                      color: "var(--neu-text-secondary)",
                    }
              }
            >
              {tabIcons[tab]}
              {tabLabels[tab]}
            </button>
          );
        })}
      </motion.div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.25 }}
          className="flex flex-col gap-4"
        >
          {activeTab === "long-term" ? (
            <LongTermTab
              pendingLocalGoals={pendingLocalGoals}
              onLocalGoalAdded={handleLocalGoalAdded}
              pendingLocalLifeGoals={pendingLocalLifeGoals}
              onLocalLifeGoalAdded={handleLocalLifeGoalAdded}
            />
          ) : (
            <>
              <AddGoalForm
                tab={activeTab}
                onLocalGoalAdded={handleLocalGoalAdded}
              />
              <GoalsList
                tab={activeTab}
                pendingLocalGoals={pendingLocalGoals}
              />
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
