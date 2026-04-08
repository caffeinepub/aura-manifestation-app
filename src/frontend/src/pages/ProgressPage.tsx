import {
  Award,
  Calendar,
  Flame,
  Lock,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { MilestoneBadge } from "../backend";
import {
  getActiveDays,
  getStreakData,
  updateStreak,
  useGetGrowthStats,
  useGetMilestoneBadges,
} from "../hooks/useQueries";
import { useGetGratitudeEntries } from "../hooks/useQueries";

// Metadata for all possible badges
const BADGE_META: Record<
  MilestoneBadge,
  { label: string; emoji: string; hint: string; color: string }
> = {
  [MilestoneBadge.days7]: {
    label: "7-Day Warrior",
    emoji: "🏆",
    hint: "Maintain a 7-day streak to unlock",
    color: "from-amber-50 to-yellow-100 border-amber-200",
  },
  [MilestoneBadge.days30]: {
    label: "30-Day Champion",
    emoji: "💎",
    hint: "Maintain a 30-day streak to unlock",
    color: "from-sky-50 to-blue-100 border-sky-200",
  },
  [MilestoneBadge.days100]: {
    label: "100-Day Legend",
    emoji: "🔥",
    hint: "Maintain a 100-day streak to unlock",
    color: "from-emerald-50 to-green-100 border-emerald-200",
  },
  [MilestoneBadge.days365]: {
    label: "365-Day Master",
    emoji: "⭐",
    hint: "Maintain a year-long streak to unlock",
    color: "from-purple-50 to-violet-100 border-purple-200",
  },
  [MilestoneBadge.firstGoal]: {
    label: "Goal Setter",
    emoji: "🎯",
    hint: "Create your first goal to unlock",
    color: "from-rose-50 to-pink-100 border-rose-200",
  },
  [MilestoneBadge.affirmationStarter]: {
    label: "Affirmation Starter",
    emoji: "✨",
    hint: "Write 10 affirmations to unlock",
    color: "from-orange-50 to-amber-100 border-orange-200",
  },
  [MilestoneBadge.affirmationPro]: {
    label: "Affirmation Pro",
    emoji: "🌟",
    hint: "Write 50 affirmations to unlock",
    color: "from-cyan-50 to-teal-100 border-cyan-200",
  },
  [MilestoneBadge.goalAchiever]: {
    label: "Goal Achiever",
    emoji: "🚀",
    hint: "Complete 5 goals to unlock",
    color: "from-indigo-50 to-blue-100 border-indigo-200",
  },
};

const ALL_BADGES = Object.values(MilestoneBadge);

// Stat card for Growth Report
function GrowthStatCard({
  label,
  value,
  icon: Icon,
  color,
  delay,
  statsUnavailable,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
  delay: number;
  statsUnavailable?: boolean;
}) {
  return (
    <motion.div
      data-ocid="progress.growth-stat"
      className="aura-card p-5 flex flex-col items-center text-center gap-2"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center ${color} bg-opacity-15`}
      >
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <p className="text-3xl font-extrabold text-foreground leading-none">
        {statsUnavailable ? "—" : value}
      </p>
      <p className="text-xs text-muted-foreground font-medium leading-tight">
        {label}
      </p>
    </motion.div>
  );
}

export default function ProgressPage() {
  const { streak } = getStreakData();
  const [activeDaysState, setActiveDaysState] = useState<string[]>(() =>
    getActiveDays(),
  );

  const { data: growthStats, isError: statsError } = useGetGrowthStats();

  const totalAffirmations = growthStats
    ? Number(growthStats.totalAffirmations)
    : 0;
  const totalGoals = growthStats ? Number(growthStats.totalGoals) : 0;
  const totalSessions = growthStats ? Number(growthStats.totalSessions) : 0;
  const activeDaysCount = activeDaysState.length;
  const statsUnavailable = statsError;

  const { data: badges = [] } = useGetMilestoneBadges(
    streak,
    totalAffirmations,
    totalGoals,
  );
  const { data: gratitudeEntries = [] } = useGetGratitudeEntries();

  // Build 30-day heatmap
  const today = new Date();
  const days: { date: Date; active: boolean }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push({ date: d, active: activeDaysState.includes(d.toDateString()) });
  }

  const handleHeatmapClick = (dateStr: string) => {
    const isActive = activeDaysState.includes(dateStr);
    const newActiveDays = isActive
      ? activeDaysState.filter((d) => d !== dateStr)
      : [...activeDaysState, dateStr];
    localStorage.setItem("aura_active_days", JSON.stringify(newActiveDays));
    setActiveDaysState(newActiveDays);
    updateStreak();
  };

  const earnedSet = new Set(badges.map((b) => b.toString()));

  // Compute longest streak from activeDaysState
  const sortedDays = [...activeDaysState]
    .map((d) => new Date(d).getTime())
    .sort((a, b) => a - b);
  let longestStreak = 0;
  let currentRun = 0;
  for (let i = 0; i < sortedDays.length; i++) {
    if (i === 0) {
      currentRun = 1;
    } else {
      const diff = (sortedDays[i] - sortedDays[i - 1]) / (1000 * 60 * 60 * 24);
      currentRun = diff <= 1.5 ? currentRun + 1 : 1;
    }
    longestStreak = Math.max(longestStreak, currentRun);
  }

  const streakStats = [
    {
      label: "Total Active Days",
      value: activeDaysCount,
      icon: Calendar,
      color: "text-sky-500",
    },
    {
      label: "Current Streak",
      value: streak,
      icon: Flame,
      color: "text-orange-400",
    },
    {
      label: "Longest Streak",
      value: longestStreak,
      icon: TrendingUp,
      color: "text-emerald-500",
    },
    {
      label: "Gratitude Entries",
      value: gratitudeEntries.length,
      icon: Award,
      color: "text-pink-400",
    },
  ];

  const growthStatCards = [
    {
      label: "Total Affirmations",
      value: totalAffirmations,
      icon: Sparkles,
      color: "text-violet-500",
    },
    {
      label: "Goals Created",
      value: totalGoals,
      icon: Target,
      color: "text-emerald-500",
    },
    {
      label: "369 Sessions",
      value: totalSessions,
      icon: Zap,
      color: "text-amber-500",
    },
    {
      label: "Active Days",
      value: activeDaysCount,
      icon: Calendar,
      color: "text-sky-500",
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-2xl gradient-peach flex items-center justify-center text-xl">
            🏆
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">
              Progress & Streaks
            </h1>
            <p className="text-muted-foreground text-sm">
              Consistency is the key to manifestation
            </p>
          </div>
        </div>
      </motion.div>

      {/* ── Growth Report ── */}
      <section>
        <motion.div
          className="flex items-center gap-2 mb-4"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <TrendingUp className="w-5 h-5 text-violet-500" />
          <h2 className="font-bold text-foreground text-base">Growth Report</h2>
          {statsUnavailable && (
            <span className="ml-auto text-xs text-muted-foreground italic">
              Stats unavailable
            </span>
          )}
        </motion.div>
        <div className="grid grid-cols-2 gap-4">
          {growthStatCards.map((card, i) => (
            <GrowthStatCard
              key={card.label}
              label={card.label}
              value={card.value}
              icon={card.icon}
              color={card.color}
              delay={0.05 * i}
              statsUnavailable={
                statsUnavailable && card.label !== "Active Days"
              }
            />
          ))}
        </div>
      </section>

      {/* ── Your Badges ── */}
      <section>
        <motion.div
          className="flex items-center gap-2 mb-4"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Award className="w-5 h-5 text-amber-500" />
          <h2 className="font-bold text-foreground text-base">Your Badges</h2>
          <span className="ml-auto text-xs text-muted-foreground">
            {earnedSet.size}/{ALL_BADGES.length} earned
          </span>
        </motion.div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {ALL_BADGES.map((badge, i) => {
            const meta = BADGE_META[badge];
            const earned = earnedSet.has(badge.toString());
            return (
              <motion.div
                key={badge}
                data-ocid={`progress.badge.${badge}`}
                className={`aura-card p-5 text-center relative overflow-hidden border-2 transition-all ${
                  earned ? `bg-gradient-to-br ${meta.color}` : "border-border"
                }`}
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: earned ? 1 : 0.55, scale: 1 }}
                transition={{ delay: 0.07 * i, duration: 0.35 }}
                whileHover={{ scale: 1.03 }}
              >
                {/* Earned checkmark */}
                {earned && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-emerald-400 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">✓</span>
                  </div>
                )}
                {/* Lock overlay for unearned */}
                {!earned && (
                  <div className="absolute top-2 right-2">
                    <Lock className="w-3.5 h-3.5 text-muted-foreground/50" />
                  </div>
                )}
                <div className="text-4xl mb-2">{meta.emoji}</div>
                <p
                  className={`font-bold text-xs leading-snug ${earned ? "text-foreground" : "text-muted-foreground"}`}
                >
                  {meta.label}
                </p>
                {!earned && (
                  <p className="text-muted-foreground/60 text-[10px] mt-1.5 leading-tight">
                    {meta.hint}
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── Streak Hero ── */}
      <motion.div
        className="aura-card p-8 gradient-mint flex flex-col sm:flex-row items-center justify-between gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
      >
        <div className="text-center sm:text-left">
          <p className="text-mint-700 font-semibold text-sm uppercase tracking-wide mb-1">
            Current Streak
          </p>
          <div className="flex items-center gap-3">
            <Flame className="w-10 h-10 text-orange-400" />
            <span className="text-6xl font-extrabold text-foreground">
              {streak}
            </span>
            <span className="text-2xl font-semibold text-muted-foreground">
              days
            </span>
          </div>
          <p className="text-mint-600 text-sm mt-2">
            {streak === 0
              ? "Start your streak today!"
              : streak < 7
                ? `${7 - streak} more days to your first badge!`
                : streak < 30
                  ? `${30 - streak} more days to the 30-day badge!`
                  : "You're unstoppable! Keep going! ✨"}
          </p>
        </div>
        <div className="text-6xl float-anim">🏆</div>
      </motion.div>

      {/* ── Streak Stats Grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {streakStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            data-ocid="progress.card"
            className="aura-card p-5 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
          >
            <stat.icon className={`w-6 h-6 mx-auto mb-2 ${stat.color}`} />
            <p className="text-3xl font-extrabold text-foreground">
              {stat.value}
            </p>
            <p className="text-muted-foreground text-xs mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* ── 30-Day Activity Heatmap ── */}
      <div className="aura-card p-6">
        <h2 className="font-bold text-foreground mb-1">30-Day Activity</h2>
        <p className="text-xs text-muted-foreground mb-4">
          Tap a day to mark it active
        </p>
        <div className="flex flex-wrap gap-1.5">
          {days.map((day, i) => (
            <button
              key={day.date.toDateString()}
              type="button"
              data-ocid={`progress.item.${i + 1}`}
              aria-label={`${day.active ? "Unmark" : "Mark"} ${day.date.toDateString()} as active`}
              onClick={() => handleHeatmapClick(day.date.toDateString())}
              className={`heatmap-cell transition-all hover:scale-110 focus:outline-none focus:ring-2 focus:ring-mint-300 ${
                day.active ? "bg-mint-400" : "bg-gray-100 hover:bg-mint-200"
              }`}
              title={`${day.date.toDateString()}${day.active ? " — Active" : ""}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-3 mt-3">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-gray-100" />
            <span className="text-xs text-muted-foreground">Inactive</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-mint-400" />
            <span className="text-xs text-muted-foreground">Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
