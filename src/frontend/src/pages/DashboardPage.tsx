import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { PageRoute } from "../App";
import {
  getActiveDays,
  getLocalTally,
  getStreakData,
  incrementLocalTally,
  updateStreak,
  useGetAffirmations,
  useGetGoals,
  useGetLifeGoals,
  useGetMentalDietTally,
  useUpdateMentalDietTally,
} from "../hooks/useQueries";

// ─── 369 localStorage helpers ─────────────────────────────────────────────────

interface Progress369 {
  affirmation: string;
  morning: number;
  afternoon: number;
  night: number;
  date: string;
}

function getToday369(): Progress369 | null {
  const today = new Date().toDateString();
  try {
    const saved: Progress369 | null = JSON.parse(
      localStorage.getItem("aura_369_progress") || "null",
    );
    if (saved?.date === today) return saved;
  } catch {
    // ignore parse errors
  }
  return null;
}

// Expand 369 progress into a flat list of affirmation-session items
interface AffirmationItem {
  text: string;
  session: string;
  idx: number;
}

function expand369Affirmations(p: Progress369): AffirmationItem[] {
  const sessions = [
    { label: "Morning", count: p.morning },
    { label: "Afternoon", count: p.afternoon },
    { label: "Evening", count: p.night },
  ];
  const items: AffirmationItem[] = [];
  let idx = 0;
  for (const s of sessions) {
    for (let i = 0; i < s.count; i++) {
      items.push({ text: p.affirmation, session: s.label, idx: idx++ });
    }
  }
  return items;
}

// ─── Nav tabs ─────────────────────────────────────────────────────────────────

const NAV_TABS: { label: string; route: PageRoute }[] = [
  { label: "Dashboard", route: "dashboard" },
  { label: "Action Hub", route: "methods" },
  { label: "Mental Diet", route: "progress" },
];

// ─── Calendar helpers ─────────────────────────────────────────────────────────

function buildCalendarRows(year: number, month: number): (number | null)[][] {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const flat: (number | null)[] = Array<null>(firstDay).fill(null);
  for (let d = 1; d <= daysInMonth; d++) flat.push(d);
  while (flat.length % 7 !== 0) flat.push(null);
  const rows: (number | null)[][] = [];
  for (let i = 0; i < flat.length; i += 7) rows.push(flat.slice(i, i + 7));
  return rows;
}

function getDateStringForDay(year: number, month: number, day: number): string {
  return new Date(year, month, day).toDateString();
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ─── Progress row ─────────────────────────────────────────────────────────────

interface ProgressRowProps {
  label: string;
  done: number;
  total: number;
  gradient: string;
}

function ProgressRow({ label, done, total, gradient }: ProgressRowProps) {
  const pct = total > 0 ? Math.min((done / total) * 100, 100) : 0;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span
          className="text-xs font-semibold"
          style={{ color: "var(--neu-text)" }}
        >
          {label}
        </span>
        <span
          className="text-xs font-bold"
          style={{ color: "var(--neu-text-secondary)" }}
        >
          {done}/{total}
        </span>
      </div>
      <div className="neu-progress-track h-3 w-full">
        {pct > 0 && (
          <div
            className="h-full rounded-full"
            style={{
              width: `${pct}%`,
              background: gradient,
              transition: "width 0.5s ease",
            }}
          />
        )}
      </div>
    </div>
  );
}

// ─── Daily Intentions Card ────────────────────────────────────────────────────

function DailyIntentionsCard() {
  const key = `aura_daily_intentions_${getTodayKey()}`;
  const [text, setText] = useState(() => localStorage.getItem(key) ?? "");
  const [saved, setSaved] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSave = () => {
    localStorage.setItem(key, text);
    setSaved(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setSaved(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.08 }}
      className="neu-card p-5"
      data-ocid="dashboard.daily_intentions_card"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">🎯</span>
        <h2
          className="font-extrabold text-base"
          style={{ color: "var(--neu-text)" }}
        >
          Daily Intentions
        </h2>
      </div>
      <div
        className="rounded-2xl overflow-hidden mb-3"
        style={{
          background: "var(--neu-bg)",
          boxShadow:
            "inset 3px 3px 6px rgba(163,177,198,0.5), inset -3px -3px 6px rgba(255,255,255,0.8)",
        }}
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What do you intend to manifest today? Write it as if it's already true…"
          rows={3}
          data-ocid="dashboard.intentions_textarea"
          className="w-full px-4 py-3 text-sm resize-none outline-none"
          style={{
            background: "transparent",
            color: "var(--neu-text)",
            lineHeight: 1.6,
          }}
        />
      </div>
      <button
        type="button"
        data-ocid="dashboard.intentions_save_button"
        onClick={handleSave}
        className="w-full py-2.5 font-bold text-sm rounded-2xl transition-all"
        style={{
          background: saved
            ? "linear-gradient(135deg, #4ade80, #22c55e)"
            : "linear-gradient(135deg, #60a5fa, #3b82f6)",
          color: "white",
          boxShadow: saved
            ? "inset 2px 2px 4px rgba(0,0,0,0.1)"
            : "4px 4px 8px rgba(163,177,198,0.5), -4px -4px 8px rgba(255,255,255,0.8)",
        }}
      >
        {saved ? "✓ Saved!" : "Save Intentions"}
      </button>
    </motion.div>
  );
}

// ─── 369 Affirmations Today Card ──────────────────────────────────────────────

const SESSION_COLORS: Record<string, string> = {
  Morning: "linear-gradient(135deg, #f59e0b, #fbbf24)",
  Afternoon: "linear-gradient(135deg, #60a5fa, #3b82f6)",
  Evening: "linear-gradient(135deg, #9B8FE8, #7EB6E8)",
};

interface AffirmationsTodayCardProps {
  onNavigate: (route: PageRoute) => void;
}

function AffirmationsTodayCard({ onNavigate }: AffirmationsTodayCardProps) {
  const PREVIEW_LIMIT = 5;
  const [showAll, setShowAll] = useState(false);

  const progress = getToday369();
  const allItems = progress ? expand369Affirmations(progress) : [];
  const totalCount = allItems.length;
  const displayItems = showAll ? allItems : allItems.slice(0, PREVIEW_LIMIT);
  const hasMore = totalCount > PREVIEW_LIMIT;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.22 }}
      className="neu-card p-5"
      data-ocid="dashboard.affirmations_today_card"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">✍️</span>
          <h2
            className="font-extrabold text-base"
            style={{ color: "var(--neu-text)" }}
          >
            369 Today
          </h2>
          {totalCount > 0 && (
            <span
              className="text-xs font-extrabold px-2 py-0.5 rounded-full"
              style={{
                background: "linear-gradient(135deg, #9B8FE8, #7EB6E8)",
                color: "white",
                minWidth: 24,
                textAlign: "center",
              }}
            >
              {totalCount}
            </span>
          )}
        </div>
        <button
          type="button"
          data-ocid="dashboard.affirmations_today_go_button"
          onClick={() => onNavigate("methods")}
          className="text-xs font-bold px-3 py-1.5 rounded-full transition-all"
          style={{
            background: "var(--neu-bg)",
            color: "#5A9FD4",
            boxShadow:
              "3px 3px 6px rgba(163,177,198,0.5), -3px -3px 6px rgba(255,255,255,0.8)",
          }}
        >
          Open 369 →
        </button>
      </div>

      {totalCount === 0 ? (
        /* Empty state */
        <div
          className="flex flex-col items-center gap-3 py-5 rounded-2xl"
          style={{
            background: "var(--neu-bg)",
            boxShadow:
              "inset 3px 3px 6px rgba(163,177,198,0.5), inset -3px -3px 6px rgba(255,255,255,0.8)",
          }}
        >
          <span className="text-3xl">🌅</span>
          <p
            className="text-sm font-semibold text-center px-4"
            style={{ color: "var(--neu-text-secondary)" }}
          >
            No 369 affirmations yet today.
            <br />
            Start your morning session!
          </p>
          <button
            type="button"
            data-ocid="dashboard.affirmations_today_empty_cta"
            onClick={() => onNavigate("methods")}
            className="px-5 py-2 font-bold text-sm text-white rounded-2xl"
            style={{
              background: "linear-gradient(135deg, #7EB6E8, #5A9FD4)",
              boxShadow:
                "4px 4px 8px rgba(163,177,198,0.6), -4px -4px 8px rgba(255,255,255,0.8)",
            }}
          >
            ✨ Start Morning Session
          </button>
        </div>
      ) : (
        /* Affirmations list */
        <div className="flex flex-col gap-2">
          {displayItems.map((item) => (
            <div
              key={item.idx}
              className="flex items-start gap-3 px-3 py-2.5 rounded-2xl"
              style={{
                background: "var(--neu-bg)",
                boxShadow:
                  "3px 3px 6px rgba(163,177,198,0.4), -3px -3px 6px rgba(255,255,255,0.7)",
              }}
            >
              {/* Session badge */}
              <span
                className="flex-shrink-0 text-[10px] font-extrabold px-2 py-1 rounded-full text-white mt-0.5"
                style={{
                  background:
                    SESSION_COLORS[item.session] ??
                    "linear-gradient(135deg, #9B8FE8, #7EB6E8)",
                  whiteSpace: "nowrap",
                }}
              >
                {item.session}
              </span>
              {/* Affirmation text */}
              <p
                className="text-sm font-medium leading-snug min-w-0 flex-1"
                style={{ color: "var(--neu-text)" }}
              >
                {item.text}
              </p>
            </div>
          ))}

          {/* View all / collapse */}
          {hasMore && (
            <button
              type="button"
              data-ocid="dashboard.affirmations_today_view_all"
              onClick={() => {
                if (showAll) {
                  setShowAll(false);
                } else {
                  setShowAll(true);
                }
              }}
              className="w-full py-2 mt-1 font-bold text-sm rounded-2xl transition-all"
              style={{
                background: "var(--neu-bg)",
                color: "#5A9FD4",
                boxShadow:
                  "3px 3px 6px rgba(163,177,198,0.4), -3px -3px 6px rgba(255,255,255,0.7)",
              }}
            >
              {showAll
                ? "▲ Show less"
                : `▼ View all ${totalCount} affirmations`}
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

interface DashboardPageProps {
  onNavigate?: (route: PageRoute) => void;
}

export default function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { data: goals = [] } = useGetGoals();
  const { data: lifeGoals = [] } = useGetLifeGoals();
  const { data: tally } = useGetMentalDietTally();
  const { data: affirmations = [] } = useGetAffirmations();
  const updateTally = useUpdateMentalDietTally();

  const [streakState, setStreakState] = useState(() => getStreakData().streak);
  const [activeDaysState, setActiveDaysState] = useState<string[]>(() =>
    getActiveDays(),
  );

  // localStorage-first tally — seeded immediately from localStorage, no delay
  const [localTally, setLocalTally] = useState(() => getLocalTally());

  // When backend data arrives, take the maximum to avoid losing clicks
  useEffect(() => {
    if (tally != null) {
      const backendAbundance = Number(tally.abundanceCount ?? 0);
      const backendLack = Number(tally.lackCount ?? 0);
      setLocalTally((prev) => ({
        abundance: Math.max(prev.abundance, backendAbundance),
        lack: Math.max(prev.lack, backendLack),
      }));
    }
  }, [tally]);

  const abundanceCount = localTally.abundance;
  const lackCount = localTally.lack;
  const netScore = abundanceCount - lackCount;

  const handleTally = async (abundance: boolean) => {
    // Write to localStorage immediately — data is never lost on refresh
    const updated = incrementLocalTally(abundance);
    setLocalTally(updated);

    // Attempt backend sync (non-blocking, silent on failure)
    try {
      await updateTally.mutateAsync({ abundance, increment: true });
    } catch (err) {
      // localStorage already updated — user's count is safe
      console.warn("[handleTally] backend sync failed:", err);
    }
  };

  // Calendar click toggle
  const handleDayClick = (day: number) => {
    const dateStr = getDateStringForDay(
      today.getFullYear(),
      today.getMonth(),
      day,
    );
    const isActive = activeDaysState.includes(dateStr);
    const newActiveDays = isActive
      ? activeDaysState.filter((d) => d !== dateStr)
      : [...activeDaysState, dateStr];
    localStorage.setItem("aura_active_days", JSON.stringify(newActiveDays));
    setActiveDaysState(newActiveDays);

    // Recalculate streak
    updateStreak();
    setStreakState(getStreakData().streak);
  };

  // Goals display — use real goals or life goals
  const topGoals = [...goals]
    .sort((a, b) => Number(a.position) - Number(b.position))
    .slice(0, 3);
  const GOAL_EMOJIS = ["💰", "🌿", "🌟", "✨", "🎯", "💪"];

  // Daily Intentions from favorite affirmations (sidebar display inside goals card)
  const favoriteIntentions = affirmations
    .filter((a) => a.isFavorite)
    .slice(0, 3)
    .map((a) => a.text);

  const today = new Date();
  const todayDate = today.getDate();
  const calendarRows = buildCalendarRows(today.getFullYear(), today.getMonth());
  const monthLabel = today.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });
  const dayHeaders = ["S", "M", "T", "W", "T", "F", "S"];

  const navigate = (route: PageRoute) => {
    if (onNavigate) {
      onNavigate(route);
    } else {
      window.location.hash = `/${route}`;
    }
  };

  const currentHash = window.location.hash.replace("#/", "") || "dashboard";

  return (
    <div
      className="flex flex-col gap-0"
      style={{ background: "var(--neu-bg)" }}
    >
      {/* ── Navigation Tabs ──────────────────────────────────────────────── */}
      <div
        className="sticky top-16 z-40 px-4 sm:px-6 py-3 flex justify-center"
        style={{ background: "var(--neu-bg)" }}
      >
        <div
          className="flex gap-2 p-2 rounded-full"
          style={{
            background: "var(--neu-bg)",
            boxShadow:
              "6px 6px 12px rgba(163,177,198,0.4), -6px -6px 12px rgba(255,255,255,0.7)",
          }}
        >
          {NAV_TABS.map((tab) => {
            const isActive =
              tab.route === "dashboard"
                ? currentHash === "dashboard" || currentHash === ""
                : currentHash === tab.route;
            return (
              <button
                key={tab.route}
                type="button"
                data-ocid={`nav.tab_${tab.route}`}
                onClick={() => navigate(tab.route)}
                className={isActive ? "neu-pill-active" : "neu-pill"}
                style={{ fontSize: "0.875rem" }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Page Content ─────────────────────────────────────────────────── */}
      <div className="px-4 sm:px-6 pb-6 flex flex-col gap-5">
        {/* My Goals Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="neu-card-lg neu-watermark p-5"
          data-ocid="dashboard.goals_card"
        >
          <div className="flex items-center justify-between mb-4">
            <h2
              className="font-extrabold text-lg"
              style={{ color: "var(--neu-text)" }}
            >
              My Goals
            </h2>
            <span
              className="text-xs font-semibold px-2 py-1 rounded-full"
              style={{ background: "rgba(126,182,232,0.15)", color: "#5A9FD4" }}
            >
              🔥 {streakState} day streak
            </span>
          </div>

          {topGoals.length > 0 ? (
            <div className="flex flex-col gap-3">
              {topGoals.map((goal, i) => (
                <div
                  key={goal.id.toString()}
                  className="flex items-center gap-3"
                >
                  <div
                    className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-full text-xl"
                    style={{
                      background: "var(--neu-card)",
                      boxShadow:
                        "3px 3px 7px rgba(163,177,198,0.5), -3px -3px 7px rgba(255,255,255,0.8)",
                    }}
                  >
                    {GOAL_EMOJIS[i] ?? "✨"}
                  </div>
                  <span
                    className="font-semibold text-sm"
                    style={{ color: "var(--neu-text)" }}
                  >
                    {goal.text}
                  </span>
                </div>
              ))}
            </div>
          ) : lifeGoals.length > 0 ? (
            <div className="flex flex-col gap-3">
              {lifeGoals.slice(0, 3).map((goal, i) => (
                <div
                  key={goal.id.toString()}
                  className="flex items-center gap-3"
                >
                  <div
                    className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-full text-xl"
                    style={{
                      background: "var(--neu-card)",
                      boxShadow:
                        "3px 3px 7px rgba(163,177,198,0.5), -3px -3px 7px rgba(255,255,255,0.8)",
                    }}
                  >
                    {GOAL_EMOJIS[i] ?? "🌟"}
                  </div>
                  <span
                    className="font-semibold text-sm"
                    style={{ color: "var(--neu-text)" }}
                  >
                    {goal.title}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <p
                className="text-sm font-medium"
                style={{ color: "var(--neu-text-secondary)" }}
              >
                No goals yet — add your first goal in{" "}
                <button
                  type="button"
                  onClick={() => navigate("goals")}
                  className="font-bold underline"
                  style={{ color: "#5A9FD4" }}
                >
                  Life Goals
                </button>
              </p>
            </div>
          )}

          {/* Favorite affirmations as intentions (inside goals card) */}
          {favoriteIntentions.length > 0 && (
            <div
              className="mt-4 pt-4"
              style={{ borderTop: "1px solid rgba(163,177,198,0.2)" }}
            >
              <p
                className="text-xs font-bold uppercase tracking-wide mb-2"
                style={{ color: "var(--neu-text-secondary)" }}
              >
                ✦ Starred Affirmations
              </p>
              {favoriteIntentions.map((intention, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static list
                <div key={i} className="flex items-center gap-2 mb-1.5">
                  <span style={{ color: "#4CAF50" }}>✦</span>
                  <span
                    className="text-sm"
                    style={{ color: "var(--neu-text)" }}
                  >
                    {intention}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Daily Intentions Card — write your own for today */}
        <DailyIntentionsCard />

        {/* Two-column: Streaks + Method Trackers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Streaks Calendar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="neu-card p-5"
            data-ocid="dashboard.streaks_card"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <h2
                  className="font-extrabold text-base"
                  style={{ color: "var(--neu-text)" }}
                >
                  Streaks
                </h2>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{
                    background: "rgba(126,182,232,0.18)",
                    color: "#5A9FD4",
                  }}
                >
                  {streakState} days
                </span>
              </div>
              {/* Trophy badge */}
              <div
                className="flex flex-col items-center px-3 py-2 rounded-2xl"
                style={{
                  background: "linear-gradient(135deg, #7EB6E8, #9B8FE8)",
                  boxShadow:
                    "4px 4px 8px rgba(163,177,198,0.6), -4px -4px 8px rgba(255,255,255,0.8)",
                }}
              >
                <span className="text-xl">🏆</span>
                <span className="text-white text-[10px] font-bold leading-tight mt-0.5 whitespace-nowrap">
                  {streakState} Days Strong!
                </span>
              </div>
            </div>
            <div
              className="text-center text-xs font-semibold mb-2"
              style={{ color: "var(--neu-text-secondary)" }}
            >
              {monthLabel}
            </div>
            <p
              className="text-[10px] text-center mb-2"
              style={{ color: "var(--neu-text-secondary)" }}
            >
              Tap a day to toggle it active
            </p>
            <div className="grid grid-cols-7 gap-1 text-center">
              {dayHeaders.map((d, colIdx) => (
                <div
                  key={`dh-${colIdx}-${d}`}
                  className="text-[10px] font-bold pb-1"
                  style={{ color: "var(--neu-text-secondary)" }}
                >
                  {d}
                </div>
              ))}
              {calendarRows.map((row, rowIdx) =>
                row.map((day, colIdx) => {
                  const cellKey = `cell-r${rowIdx}-c${colIdx}`;
                  if (day === null) return <div key={cellKey} />;
                  const dateStr = getDateStringForDay(
                    today.getFullYear(),
                    today.getMonth(),
                    day,
                  );
                  const isActive = activeDaysState.includes(dateStr);
                  const isToday = day === todayDate;
                  const isFuture = day > todayDate;
                  return (
                    <button
                      key={`d-${day}`}
                      type="button"
                      data-ocid={`dashboard.streak_day_${day}`}
                      onClick={() => !isFuture && handleDayClick(day)}
                      aria-label={`${isActive ? "Unmark" : "Mark"} ${dateStr} as active`}
                      className="aspect-square flex items-center justify-center rounded-full transition-all"
                      style={{
                        background: isActive
                          ? "linear-gradient(135deg, #4ade80, #60a5fa)"
                          : "transparent",
                        color: isActive
                          ? "white"
                          : isFuture
                            ? "#b0bec5"
                            : "var(--neu-text)",
                        outline: isToday ? "2px solid #7EB6E8" : "none",
                        outlineOffset: "1px",
                        fontSize: "11px",
                        fontWeight: isActive ? 700 : 500,
                        cursor: isFuture ? "default" : "pointer",
                        boxShadow: isActive
                          ? "inset 2px 2px 4px rgba(0,0,0,0.1)"
                          : undefined,
                      }}
                    >
                      {day}
                    </button>
                  );
                }),
              )}
            </div>
          </motion.div>

          {/* Method Trackers */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="neu-card p-5 flex flex-col gap-4"
            data-ocid="dashboard.method_trackers_card"
          >
            <h2
              className="font-extrabold text-base"
              style={{ color: "var(--neu-text)" }}
            >
              Method Trackers
            </h2>
            <div
              className="rounded-2xl p-4 flex flex-col gap-3"
              style={{
                background: "var(--neu-bg)",
                boxShadow:
                  "inset 3px 3px 6px rgba(163,177,198,0.5), inset -3px -3px 6px rgba(255,255,255,0.8)",
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="font-bold text-sm"
                  style={{ color: "var(--neu-text)" }}
                >
                  369 Method
                </span>
                <span
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                  style={{
                    background: "rgba(126,182,232,0.2)",
                    color: "#5A9FD4",
                  }}
                >
                  Daily
                </span>
              </div>
              <ProgressRow
                label="Morning"
                done={3}
                total={3}
                gradient="linear-gradient(90deg, #4ade80, #22c55e)"
              />
              <ProgressRow
                label="Afternoon"
                done={1}
                total={6}
                gradient="linear-gradient(90deg, #60a5fa, #3b82f6)"
              />
              <ProgressRow
                label="Evening"
                done={0}
                total={9}
                gradient="linear-gradient(90deg, #9B8FE8, #7EB6E8)"
              />
            </div>
            <button
              type="button"
              data-ocid="dashboard.start_session_button"
              onClick={() => navigate("methods")}
              className="w-full py-3 font-bold text-sm text-white rounded-2xl mt-auto"
              style={{
                background: "linear-gradient(135deg, #7EB6E8, #5A9FD4)",
                boxShadow:
                  "6px 6px 12px rgba(163,177,198,0.6), -6px -6px 12px rgba(255,255,255,0.8)",
                transition: "box-shadow 0.1s ease",
              }}
              onMouseDown={(e) => {
                (e.currentTarget as HTMLButtonElement).style.boxShadow =
                  "inset 3px 3px 6px rgba(0,0,0,0.15), 0 2px 8px rgba(126,182,232,0.3)";
              }}
              onMouseUp={(e) => {
                (e.currentTarget as HTMLButtonElement).style.boxShadow =
                  "6px 6px 12px rgba(163,177,198,0.6), -6px -6px 12px rgba(255,255,255,0.8)";
              }}
            >
              ✨ Start Evening Session
            </button>
          </motion.div>
        </div>

        {/* 369 Affirmations Today Card */}
        <AffirmationsTodayCard onNavigate={navigate} />

        {/* Mental Diet Tally Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.28 }}
          className="neu-card p-5"
          data-ocid="dashboard.mental_diet_card"
        >
          <div className="flex items-center justify-between mb-4">
            <h2
              className="font-extrabold text-base"
              style={{ color: "var(--neu-text)" }}
            >
              Mental Diet Tally
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-lg">✅</span>
              <span className="text-lg">👍</span>
            </div>
          </div>

          {/* Score display */}
          <div className="flex items-center justify-center mb-6">
            <span
              className="font-black"
              style={{
                fontSize: "2.75rem",
                color: "#4CAF50",
                lineHeight: 1,
              }}
            >
              +{abundanceCount}
            </span>
            <span
              className="font-black mx-3"
              style={{
                fontSize: "2.75rem",
                color: "var(--neu-text-secondary)",
                lineHeight: 1,
              }}
            >
              /
            </span>
            <span
              className="font-black"
              style={{
                fontSize: "2.75rem",
                color: "#EF5350",
                lineHeight: 1,
              }}
            >
              -{lackCount}
            </span>
          </div>

          {/* Controls — matching neumorphic style */}
          <div className="flex items-center justify-center gap-6">
            {/* Plus button — large circle green */}
            <button
              type="button"
              data-ocid="dashboard.tally_plus_button"
              onClick={() => handleTally(true)}
              disabled={updateTally.isPending}
              aria-label="Add positive thought"
              className="flex items-center justify-center font-extrabold text-white transition-all active:scale-95"
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #4ade80, #22c55e)",
                fontSize: "2rem",
                flexShrink: 0,
                boxShadow:
                  "5px 5px 10px rgba(163,177,198,0.6), -5px -5px 10px rgba(255,255,255,0.9), 0 2px 8px rgba(74,222,128,0.3)",
                opacity: updateTally.isPending ? 0.7 : 1,
              }}
              onMouseDown={(e) => {
                (e.currentTarget as HTMLButtonElement).style.boxShadow =
                  "inset 3px 3px 6px rgba(0,0,0,0.15), 0 1px 4px rgba(74,222,128,0.2)";
              }}
              onMouseUp={(e) => {
                (e.currentTarget as HTMLButtonElement).style.boxShadow =
                  "5px 5px 10px rgba(163,177,198,0.6), -5px -5px 10px rgba(255,255,255,0.9), 0 2px 8px rgba(74,222,128,0.3)";
              }}
            >
              +
            </button>

            {/* Net score display */}
            <div
              className="flex flex-col items-center px-6 py-3 rounded-2xl"
              style={{
                background: "var(--neu-bg)",
                boxShadow:
                  "inset 3px 3px 6px rgba(163,177,198,0.5), inset -3px -3px 6px rgba(255,255,255,0.8)",
              }}
            >
              <span
                className="text-xs font-semibold mb-0.5"
                style={{ color: "var(--neu-text-secondary)" }}
              >
                Net Score
              </span>
              <span
                className="font-extrabold text-2xl"
                style={{ color: netScore >= 0 ? "#4CAF50" : "#EF5350" }}
              >
                {netScore >= 0 ? "+" : ""}
                {netScore}
              </span>
            </div>

            {/* Minus button — rectangular */}
            <button
              type="button"
              data-ocid="dashboard.tally_minus_button"
              onClick={() => handleTally(false)}
              disabled={updateTally.isPending}
              aria-label="Add negative thought"
              className="flex items-center justify-center font-bold transition-all active:scale-95"
              style={{
                width: 72,
                height: 56,
                borderRadius: 16,
                background: "var(--neu-card)",
                color: "#EF5350",
                fontSize: "1.75rem",
                flexShrink: 0,
                boxShadow:
                  "5px 5px 10px rgba(163,177,198,0.6), -5px -5px 10px rgba(255,255,255,0.9)",
                opacity: updateTally.isPending ? 0.7 : 1,
              }}
              onMouseDown={(e) => {
                (e.currentTarget as HTMLButtonElement).style.boxShadow =
                  "inset 3px 3px 6px rgba(163,177,198,0.5), inset -3px -3px 6px rgba(255,255,255,0.8)";
              }}
              onMouseUp={(e) => {
                (e.currentTarget as HTMLButtonElement).style.boxShadow =
                  "5px 5px 10px rgba(163,177,198,0.6), -5px -5px 10px rgba(255,255,255,0.9)";
              }}
            >
              −
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
