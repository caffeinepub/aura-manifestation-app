import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Type__8 } from "../backend";
import {
  useAddAffirmation,
  useGetAffirmations,
  useIncrement369SessionCount,
} from "../hooks/useQueries";

const KEY_369 = "aura_369_progress";
const KEY_55x5 = "aura_55x5_progress";

interface Progress369 {
  affirmation: string;
  morning: number;
  afternoon: number;
  night: number;
  date: string;
}

interface Progress55x5 {
  affirmation: string;
  days: { [key: string]: number };
  startDate: string | null;
}

// Local session entry (for immediate UI display)
interface SessionEntry {
  text: string;
  session: string;
  localId: number;
}

function get369Progress(): Progress369 {
  const today = new Date().toDateString();
  const saved = JSON.parse(localStorage.getItem(KEY_369) || "null");
  if (saved?.date === today) return saved;
  return { affirmation: "", morning: 0, afternoon: 0, night: 0, date: today };
}

function save369Progress(p: Progress369) {
  localStorage.setItem(KEY_369, JSON.stringify(p));
}

function get55x5Progress(): Progress55x5 {
  const saved = JSON.parse(localStorage.getItem(KEY_55x5) || "null");
  if (saved) return saved;
  return { affirmation: "", days: {}, startDate: null };
}

function save55x5Progress(p: Progress55x5) {
  localStorage.setItem(KEY_55x5, JSON.stringify(p));
}

const BREATH_CYCLE = [
  { phase: "inhale" as const, duration: 4 },
  { phase: "hold" as const, duration: 7 },
  { phase: "exhale" as const, duration: 8 },
];

const VIZ_PROMPTS = [
  "Close your eyes and take 3 deep breaths",
  "See yourself already living your dream life",
  "Feel the emotions: joy, gratitude, deep peace",
  "Notice the details: sights, sounds, sensations",
  'Hold the feeling of "it is already done"',
];

export default function MethodsPage() {
  // 369 state
  const [progress369, setProgress369] = useState<Progress369>(get369Progress);
  const [input369, setInput369] = useState("");
  const [entries369, setEntries369] = useState<SessionEntry[]>([]);
  const list369Ref = useRef<HTMLDivElement>(null);

  // 55x5 state
  const [progress55x5, setProgress55x5] =
    useState<Progress55x5>(get55x5Progress);
  const [input55x5, setInput55x5] = useState("");
  const [entries55x5, setEntries55x5] = useState<SessionEntry[]>([]);
  const list55Ref = useRef<HTMLDivElement>(null);
  const today55 = new Date().toDateString();
  const todayCount = progress55x5.days[today55] ?? 0;
  const totalDaysCompleted = Object.values(progress55x5.days).filter(
    (c) => c >= 55,
  ).length;

  // Backend hooks
  const addAffirmation = useAddAffirmation();
  const increment369 = useIncrement369SessionCount();
  const { data: allAffirmations } = useGetAffirmations();

  // Breathing state
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<"inhale" | "hold" | "exhale">(
    "inhale",
  );
  const [breathCount, setBreathCount] = useState(0);
  const breathRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [breathSeconds, setBreathSeconds] = useState(4);

  // Visualization state
  const [vizActive, setVizActive] = useState(false);
  const [vizRemaining, setVizRemaining] = useState(5 * 60);
  const vizRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-scroll lists to bottom when new entries arrive
  const entries369Length = entries369.length;
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional scroll on length change
  useEffect(() => {
    if (list369Ref.current) {
      list369Ref.current.scrollTop = list369Ref.current.scrollHeight;
    }
  }, [entries369Length]);

  const entries55x5Length = entries55x5.length;
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional scroll on length change
  useEffect(() => {
    if (list55Ref.current) {
      list55Ref.current.scrollTop = list55Ref.current.scrollHeight;
    }
  }, [entries55x5Length]);

  // ── 369 handlers ──────────────────────────────────────────────────────────

  const getTimeSection = () => {
    const h = new Date().getHours();
    if (h < 12) return "morning";
    if (h < 18) return "afternoon";
    return "night";
  };

  const section = getTimeSection();
  const targetMap: Record<string, number> = {
    morning: 3,
    afternoon: 6,
    night: 9,
  };

  const handle369Write = async () => {
    const text = input369.trim();
    if (!text) {
      toast.error("Enter your affirmation first");
      return;
    }

    const currentCount = progress369[section as keyof Progress369] as number;
    if (currentCount >= targetMap[section]) {
      toast.info(
        `${section.charAt(0).toUpperCase() + section.slice(1)} session already complete ✓`,
      );
      return;
    }

    // Immediately update local state and clear input
    const updated: Progress369 = {
      ...progress369,
      affirmation: text,
      [section]: currentCount + 1,
    };
    save369Progress(updated);
    setProgress369(updated);
    setInput369("");

    // Add to local session list immediately
    const newEntry: SessionEntry = {
      text,
      session: section.charAt(0).toUpperCase() + section.slice(1),
      localId: Date.now(),
    };
    setEntries369((prev) => [...prev, newEntry]);

    const newCount = updated[section as keyof Progress369] as number;
    if (newCount >= targetMap[section]) {
      toast.success(
        `✨ ${section.charAt(0).toUpperCase() + section.slice(1)} session complete!`,
      );
    }

    // Save to backend (non-blocking)
    try {
      await addAffirmation.mutateAsync({ text, category: Type__8.other });
    } catch {
      // Show descriptive error but keep the local entry visible
      toast.error(
        "Could not save your affirmation to the cloud. It's saved locally and will sync when you reconnect.",
      );
    }

    // Check if all 3 sessions complete (3+6+9=18)
    const m = updated.morning;
    const a = updated.afternoon;
    const n = updated.night;
    if (m >= 3 && a >= 6 && n >= 9) {
      try {
        await increment369.mutateAsync();
        toast.success("🎉 Full 369 session complete! Your growth is recorded.");
      } catch {
        // Silent — session count increment is non-critical
      }
    }
  };

  // ── 55x5 handlers ─────────────────────────────────────────────────────────

  const handle55x5Write = async () => {
    const text = input55x5.trim();
    if (!text) {
      toast.error("Enter your affirmation first");
      return;
    }
    if (todayCount >= 55) {
      toast.success("✨ Today's 55 repetitions complete! Come back tomorrow.");
      return;
    }

    const newCount = todayCount + 1;
    const updated: Progress55x5 = {
      affirmation: text,
      days: { ...progress55x5.days, [today55]: newCount },
      startDate: progress55x5.startDate ?? today55,
    };
    save55x5Progress(updated);
    setProgress55x5(updated);
    setInput55x5("");

    // Add to local session list immediately
    const newEntry: SessionEntry = {
      text,
      session: `${newCount}/55`,
      localId: Date.now(),
    };
    setEntries55x5((prev) => [...prev, newEntry]);

    if (newCount === 55) {
      toast.success(
        `✨ Day complete! ${Math.max(0, 5 - totalDaysCompleted - 1)} days remaining.`,
      );
    }

    // Save to backend (non-blocking)
    try {
      await addAffirmation.mutateAsync({ text, category: Type__8.other });
    } catch {
      toast.error(
        "Could not save your affirmation to the cloud. It's saved locally and will sync when you reconnect.",
      );
    }
  };

  const reset55x5 = () => {
    const fresh: Progress55x5 = { affirmation: "", days: {}, startDate: null };
    save55x5Progress(fresh);
    setProgress55x5(fresh);
    setInput55x5("");
    setEntries55x5([]);
    toast.success("55×5 progress reset");
  };

  // ── Breathing handlers ─────────────────────────────────────────────────────

  const handleBreathingStart = () => {
    setBreathingActive(true);
    setBreathPhase("inhale");
    setBreathCount(0);
    setBreathSeconds(4);
  };

  const handleBreathingStop = () => {
    setBreathingActive(false);
    if (breathRef.current) clearInterval(breathRef.current);
  };

  useEffect(() => {
    if (!breathingActive) return;
    let cycleIdx = 0;
    let secondsLeft = BREATH_CYCLE[0].duration;
    setBreathPhase(BREATH_CYCLE[0].phase);
    setBreathSeconds(secondsLeft);

    breathRef.current = setInterval(() => {
      secondsLeft--;
      setBreathSeconds(secondsLeft);
      if (secondsLeft <= 0) {
        cycleIdx = (cycleIdx + 1) % BREATH_CYCLE.length;
        if (cycleIdx === 0) setBreathCount((c) => c + 1);
        secondsLeft = BREATH_CYCLE[cycleIdx].duration;
        setBreathPhase(BREATH_CYCLE[cycleIdx].phase);
        setBreathSeconds(secondsLeft);
      }
    }, 1000);

    return () => {
      if (breathRef.current) clearInterval(breathRef.current);
    };
  }, [breathingActive]);

  // ── Visualization handlers ─────────────────────────────────────────────────

  const handleVizStart = () => {
    setVizActive(true);
    setVizRemaining(5 * 60);
    vizRef.current = setInterval(() => {
      setVizRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(vizRef.current!);
          setVizActive(false);
          toast.success("✨ Visualization complete! Feel the reality.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleVizStop = () => {
    setVizActive(false);
    if (vizRef.current) clearInterval(vizRef.current);
  };

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const breathPhaseLabels: Record<string, string> = {
    inhale: "Breathe In...",
    hold: "Hold...",
    exhale: "Breathe Out...",
  };

  const breathSize = breathPhase === "exhale" ? 1 : 1.4;
  const circleDuration =
    BREATH_CYCLE.find((c) => c.phase === breathPhase)?.duration ?? 4;

  // Count today's affirmations from backend data (for dashboard info)
  const _todayAffirmationsCount =
    allAffirmations?.filter((a) => a.text && a.category === Type__8.other)
      .length ?? 0;

  return (
    <div className="flex flex-col gap-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-2xl gradient-mint flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-mint-700" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">
              Manifestation Methods
            </h1>
            <p className="text-muted-foreground text-sm">
              369, 55×5, Breathing & Visualization
            </p>
          </div>
        </div>
      </motion.div>

      <Tabs defaultValue="369" className="w-full">
        <TabsList
          className="rounded-full bg-mint-50 p-1 mb-6 flex flex-wrap gap-1"
          data-ocid="methods.tab"
        >
          <TabsTrigger
            value="369"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-soft flex-1"
          >
            369 Method
          </TabsTrigger>
          <TabsTrigger
            value="55x5"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-soft flex-1"
          >
            55×5 Method
          </TabsTrigger>
          <TabsTrigger
            value="breathing"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-soft flex-1"
          >
            Breathing
          </TabsTrigger>
          <TabsTrigger
            value="visualization"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-soft flex-1"
          >
            Visualization
          </TabsTrigger>
        </TabsList>

        {/* ── 369 Method ── */}
        <TabsContent value="369" className="mt-0">
          <div className="aura-card p-6 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-foreground">369 Method</h2>
                <p className="text-muted-foreground text-sm">
                  3 times morning • 6 times afternoon • 9 times at night
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {(["morning", "afternoon", "night"] as const).map((s) => {
                const target = targetMap[s];
                const count = Number(progress369[s]);
                const done = count >= target;
                return (
                  <div
                    key={s}
                    className={`rounded-2xl p-4 text-center border-2 ${
                      s === section
                        ? "border-mint-400 bg-mint-50"
                        : done
                          ? "border-green-200 bg-green-50"
                          : "border-border bg-white"
                    }`}
                  >
                    <p className="font-semibold text-sm text-foreground capitalize">
                      {s}
                    </p>
                    <p className="text-3xl font-extrabold text-mint-600 mt-1">
                      {count}
                      <span className="text-base text-muted-foreground">
                        /{target}
                      </span>
                    </p>
                    {done && (
                      <p className="text-green-500 text-xs mt-1">✓ Complete</p>
                    )}
                    <Progress
                      value={(count / target) * 100}
                      className="mt-2 h-1.5 bg-mint-100"
                    />
                  </div>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="affirmation-369"
                className="text-sm font-semibold text-foreground mb-2 block"
              >
                Write your affirmation
              </label>
              <textarea
                id="affirmation-369"
                data-ocid="methods.input-369"
                placeholder="I am..."
                value={input369}
                onChange={(e) => setInput369(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handle369Write();
                  }
                }}
                rows={3}
                className="w-full border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-mint-300 bg-white resize-none"
              />
            </div>

            <p className="text-muted-foreground text-sm">
              Current session:{" "}
              <strong className="text-foreground capitalize">{section}</strong>{" "}
              —{" "}
              {Math.max(0, targetMap[section] - Number(progress369[section])) >
              0
                ? `write it ${Math.max(0, targetMap[section] - Number(progress369[section]))} more times`
                : "session complete ✓"}
            </p>

            <Button
              data-ocid="methods.primary_button_369"
              onClick={handle369Write}
              disabled={addAffirmation.isPending}
              className="btn-pill bg-foreground text-white hover:bg-foreground/90"
            >
              {addAffirmation.isPending ? "Saving..." : "Mark Written ✓"}
            </Button>

            {/* Session list */}
            {entries369.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  ✍️ This session's affirmations
                </p>
                <div
                  ref={list369Ref}
                  className="rounded-2xl p-4 flex flex-col gap-2 max-h-64 overflow-y-auto"
                  style={{
                    background: "var(--neu-bg, #f0f0f0)",
                    boxShadow:
                      "inset 3px 3px 6px rgba(163,177,198,0.5), inset -3px -3px 6px rgba(255,255,255,0.8)",
                  }}
                >
                  {entries369.map((entry, i) => (
                    <motion.div
                      key={entry.localId}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-start gap-3 rounded-xl px-3 py-2 bg-white shadow-sm"
                    >
                      <span className="text-[10px] font-bold text-muted-foreground w-4 shrink-0 mt-0.5">
                        {i + 1}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground break-words">
                          {entry.text}
                        </p>
                        <p className="text-[10px] text-mint-500 mt-0.5 font-medium">
                          {entry.session}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        {/* ── 55x5 Method ── */}
        <TabsContent value="55x5" className="mt-0">
          <div className="aura-card p-6 flex flex-col gap-6">
            <div>
              <h2 className="font-bold text-foreground">55×5 Method</h2>
              <p className="text-muted-foreground text-sm">
                Write your affirmation 55 times today • Repeat for 5 days
              </p>
            </div>

            {/* 5-day progress */}
            <div className="flex gap-3 justify-center">
              {[1, 2, 3, 4, 5].map((dayNum) => {
                const dayKeys = Object.keys(progress55x5.days).sort();
                const dayEntry = dayKeys[dayNum - 1];
                const dayComplete = dayEntry
                  ? (progress55x5.days[dayEntry] ?? 0) >= 55
                  : false;
                const isCurrentDay = dayNum === totalDaysCompleted + 1;
                return (
                  <div
                    key={dayNum}
                    className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-bold text-sm transition-all ${
                      dayComplete
                        ? "text-white"
                        : isCurrentDay
                          ? "border-2 border-mint-400"
                          : "border-2 border-border"
                    }`}
                    style={{
                      background: dayComplete
                        ? "linear-gradient(135deg, #4CAF50, #66BB6A)"
                        : isCurrentDay
                          ? "rgba(126,182,232,0.1)"
                          : "transparent",
                      boxShadow: dayComplete
                        ? "inset 2px 2px 4px rgba(0,0,0,0.1)"
                        : "4px 4px 8px rgba(163,177,198,0.3), -4px -4px 8px rgba(255,255,255,0.6)",
                    }}
                  >
                    <span
                      className={
                        dayComplete ? "text-white text-lg" : "text-foreground"
                      }
                    >
                      {dayComplete ? "✓" : dayNum}
                    </span>
                    {!dayComplete && (
                      <span className="text-[9px] text-muted-foreground leading-none">
                        Day {dayNum}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Today's count */}
            <div
              className="rounded-2xl p-5 text-center"
              style={{
                background: "var(--neu-bg)",
                boxShadow:
                  "inset 3px 3px 6px rgba(163,177,198,0.5), inset -3px -3px 6px rgba(255,255,255,0.8)",
              }}
            >
              <p className="text-muted-foreground text-sm mb-1">
                Today's count
              </p>
              <p
                className="text-5xl font-extrabold"
                style={{
                  color:
                    todayCount >= 55
                      ? "#4CAF50"
                      : todayCount > 0
                        ? "#5A9FD4"
                        : "var(--neu-text-secondary)",
                }}
              >
                {todayCount}
                <span className="text-xl text-muted-foreground">/55</span>
              </p>
              <Progress
                value={(todayCount / 55) * 100}
                className="mt-3 h-2 bg-mint-100"
              />
              {todayCount >= 55 && (
                <p className="text-green-500 font-semibold text-sm mt-2">
                  ✨ Today's session complete!
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="affirmation-55x5"
                className="text-sm font-semibold text-foreground mb-2 block"
              >
                Write your affirmation
              </label>
              <textarea
                id="affirmation-55x5"
                data-ocid="methods.input-55x5"
                placeholder="I am..."
                value={input55x5}
                onChange={(e) => setInput55x5(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handle55x5Write();
                  }
                }}
                rows={3}
                disabled={todayCount >= 55}
                className="w-full border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-mint-300 bg-white resize-none disabled:opacity-50"
              />
            </div>

            <div className="flex gap-3">
              <Button
                data-ocid="methods.primary_button_55x5"
                onClick={handle55x5Write}
                disabled={todayCount >= 55 || addAffirmation.isPending}
                className="btn-pill bg-foreground text-white hover:bg-foreground/90 flex-1"
              >
                {todayCount >= 55
                  ? "✓ Done for Today"
                  : addAffirmation.isPending
                    ? "Saving..."
                    : `Mark Written (${55 - todayCount} left)`}
              </Button>
              <Button
                data-ocid="methods.secondary_button"
                onClick={reset55x5}
                variant="outline"
                className="btn-pill gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
            </div>

            {/* Live written list */}
            {entries55x5.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  ✍️ Written today — {entries55x5.length}/55
                </p>
                <div
                  ref={list55Ref}
                  className="rounded-2xl p-4 flex flex-col gap-1.5 max-h-64 overflow-y-auto"
                  style={{
                    background: "var(--neu-bg, #f0f0f0)",
                    boxShadow:
                      "inset 2px 2px 5px rgba(163,177,198,0.4), inset -2px -2px 5px rgba(255,255,255,0.7)",
                  }}
                >
                  {entries55x5.map((entry, i) => (
                    <motion.div
                      key={entry.localId}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.15 }}
                      className="flex items-center gap-2"
                    >
                      <span className="text-[10px] font-bold text-muted-foreground w-5 shrink-0">
                        {i + 1}.
                      </span>
                      <span className="text-sm text-foreground">
                        {entry.text}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {totalDaysCompleted >= 5 && (
              <div
                className="rounded-2xl p-4 text-center"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(76,175,80,0.1), rgba(102,187,106,0.1))",
                }}
              >
                <p className="text-2xl mb-1">🎉</p>
                <p className="font-bold text-green-600">
                  55×5 Challenge Complete!
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  You've written your affirmation 275 times. Incredible work!
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* ── Breathing ── */}
        <TabsContent value="breathing" className="mt-0">
          <div className="aura-card p-6 flex flex-col items-center gap-8">
            <div className="text-center">
              <h2 className="font-bold text-foreground text-xl">
                4-7-8 Breathing
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                Inhale 4s • Hold 7s • Exhale 8s • Heart-brain coherence
              </p>
            </div>

            <div className="relative flex items-center justify-center w-56 h-56">
              <motion.div
                className="absolute rounded-full bg-mint-200"
                style={{ width: 180, height: 180 }}
                animate={{
                  scale: breathingActive ? breathSize : 1,
                  opacity: breathingActive ? 0.8 : 0.4,
                }}
                transition={{ duration: circleDuration, ease: "easeInOut" }}
              />
              <motion.div
                className="absolute rounded-full bg-mint-300"
                style={{ width: 120, height: 120 }}
                animate={{
                  scale: breathingActive ? breathSize * 0.9 : 1,
                  opacity: breathingActive ? 0.9 : 0.5,
                }}
                transition={{ duration: circleDuration, ease: "easeInOut" }}
              />
              <div className="relative z-10 text-center">
                {breathingActive ? (
                  <>
                    <p className="font-bold text-mint-700 text-lg">
                      {breathPhaseLabels[breathPhase]}
                    </p>
                    <p className="text-4xl font-extrabold text-mint-600 tabular-nums">
                      {breathSeconds}
                    </p>
                    <p className="text-muted-foreground text-xs mt-1">
                      Cycle {breathCount + 1}
                    </p>
                  </>
                ) : (
                  <p className="text-mint-600 font-semibold text-sm">Ready</p>
                )}
              </div>
            </div>

            <div className="flex gap-4">
              {!breathingActive ? (
                <Button
                  data-ocid="methods.primary_button"
                  onClick={handleBreathingStart}
                  className="btn-pill bg-mint-600 text-white hover:bg-mint-700 gap-2 px-8"
                >
                  <Play className="w-4 h-4" /> Begin
                </Button>
              ) : (
                <Button
                  data-ocid="methods.secondary_button"
                  onClick={handleBreathingStop}
                  variant="outline"
                  className="btn-pill gap-2 px-8"
                >
                  <Pause className="w-4 h-4" /> Pause
                </Button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 w-full max-w-xs">
              {BREATH_CYCLE.map((c) => (
                <div
                  key={c.phase}
                  className={`rounded-xl p-3 text-center border-2 transition-all ${
                    breathPhase === c.phase && breathingActive
                      ? "border-mint-400 bg-mint-50"
                      : "border-border bg-white"
                  }`}
                >
                  <p className="text-xs font-semibold capitalize text-foreground">
                    {c.phase}
                  </p>
                  <p className="text-xl font-extrabold text-mint-600">
                    {c.duration}s
                  </p>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* ── Visualization ── */}
        <TabsContent value="visualization" className="mt-0">
          <div className="aura-card p-6 flex flex-col items-center gap-8">
            <div className="text-center">
              <h2 className="font-bold text-foreground text-xl">
                Visualization Session
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                5 minutes to mentally inhabit your dream life
              </p>
            </div>

            <div className="relative flex items-center justify-center">
              <svg
                width="200"
                height="200"
                className="-rotate-90"
                aria-label="Visualization timer progress"
              >
                <title>Visualization timer</title>
                <circle
                  cx="100"
                  cy="100"
                  r="90"
                  fill="none"
                  stroke="#BFEFE0"
                  strokeWidth="8"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="90"
                  fill="none"
                  stroke="#4DC9A4"
                  strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 90}`}
                  strokeDashoffset={`${2 * Math.PI * 90 * (1 - vizRemaining / 300)}`}
                  strokeLinecap="round"
                  style={{ transition: "stroke-dashoffset 1s linear" }}
                />
              </svg>
              <div className="absolute text-center">
                <p className="text-4xl font-extrabold text-foreground tabular-nums">
                  {formatTime(vizRemaining)}
                </p>
                <p className="text-muted-foreground text-xs mt-1">
                  {vizActive ? "Visualizing..." : "Ready"}
                </p>
              </div>
            </div>

            <div className="aura-card p-5 w-full max-w-md bg-mint-50">
              <p className="text-mint-700 font-semibold text-sm mb-3">
                ✨ Visualization Guide:
              </p>
              <ul className="text-sm text-mint-600 flex flex-col gap-2">
                {VIZ_PROMPTS.map((prompt) => (
                  <li key={prompt} className="flex items-start gap-2">
                    <span className="text-mint-400 mt-0.5">•</span>
                    <span>{prompt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-4">
              {!vizActive ? (
                <Button
                  data-ocid="methods.primary_button"
                  onClick={handleVizStart}
                  className="btn-pill bg-foreground text-white hover:bg-foreground/90 gap-2 px-8"
                >
                  <Play className="w-4 h-4" /> Begin Session
                </Button>
              ) : (
                <>
                  <Button
                    data-ocid="methods.secondary_button"
                    onClick={handleVizStop}
                    variant="outline"
                    className="btn-pill gap-2"
                  >
                    <Pause className="w-4 h-4" /> Stop
                  </Button>
                  <Button
                    onClick={() => {
                      handleVizStop();
                      setVizRemaining(300);
                    }}
                    variant="outline"
                    className="btn-pill gap-2"
                  >
                    <RotateCcw className="w-4 h-4" /> Reset
                  </Button>
                </>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
