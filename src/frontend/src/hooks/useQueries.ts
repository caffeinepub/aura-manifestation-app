import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { GoalType, Type__8 } from "../backend";
import { createActor } from "../backend";

const STALE_5MIN = 5 * 60 * 1000;

// ─── localStorage helpers (namespaced) ───────────────────────────────────────

export const LS_KEYS = {
  goals: "aura_goals",
  lifeGoals: "aura_life_goals",
  tallyAbundance: "aura_tally_abundance",
  tallyLack: "aura_tally_lack",
  tallyDate: "aura_tally_date",
  streak: "aura_streak",
  lastActive: "aura_last_active",
  activeDays: "aura_active_days",
  progress369: "aura_369_progress",
  progress55x5: "aura_55x5_progress",
} as const;

// ─── Local goals cache ────────────────────────────────────────────────────────

export interface LocalGoal {
  localId: string;
  text: string;
  goalType: string;
  createdAt: number;
  synced: boolean;
}

export function getLocalGoals(): LocalGoal[] {
  try {
    return JSON.parse(localStorage.getItem(LS_KEYS.goals) || "[]");
  } catch {
    return [];
  }
}

export function saveLocalGoal(text: string, goalType: string): LocalGoal {
  const goal: LocalGoal = {
    localId: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    text,
    goalType,
    createdAt: Date.now(),
    synced: false,
  };
  const goals = getLocalGoals();
  goals.push(goal);
  localStorage.setItem(LS_KEYS.goals, JSON.stringify(goals));
  return goal;
}

export function markLocalGoalSynced(localId: string) {
  const goals = getLocalGoals().map((g) =>
    g.localId === localId ? { ...g, synced: true } : g,
  );
  localStorage.setItem(LS_KEYS.goals, JSON.stringify(goals));
}

export function removeLocalGoal(localId: string) {
  const goals = getLocalGoals().filter((g) => g.localId !== localId);
  localStorage.setItem(LS_KEYS.goals, JSON.stringify(goals));
}

// ─── Local life goals cache ───────────────────────────────────────────────────

export interface LocalLifeGoal {
  localId: string;
  title: string;
  myPlan: string;
  createdAt: number;
  synced: boolean;
}

export function getLocalLifeGoals(): LocalLifeGoal[] {
  try {
    return JSON.parse(localStorage.getItem(LS_KEYS.lifeGoals) || "[]");
  } catch {
    return [];
  }
}

export function saveLocalLifeGoal(
  title: string,
  myPlan: string,
): LocalLifeGoal {
  const goal: LocalLifeGoal = {
    localId: `llife_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title,
    myPlan,
    createdAt: Date.now(),
    synced: false,
  };
  const goals = getLocalLifeGoals();
  goals.push(goal);
  localStorage.setItem(LS_KEYS.lifeGoals, JSON.stringify(goals));
  return goal;
}

export function markLocalLifeGoalSynced(localId: string) {
  const goals = getLocalLifeGoals().map((g) =>
    g.localId === localId ? { ...g, synced: true } : g,
  );
  localStorage.setItem(LS_KEYS.lifeGoals, JSON.stringify(goals));
}

// ─── Mental Diet Tally localStorage ──────────────────────────────────────────

function getTodayKey(): string {
  return new Date().toDateString();
}

export interface LocalTally {
  abundance: number;
  lack: number;
}

export function getLocalTally(): LocalTally {
  const savedDate = localStorage.getItem(LS_KEYS.tallyDate);
  const today = getTodayKey();
  if (savedDate !== today) {
    // Reset for new day
    localStorage.setItem(LS_KEYS.tallyDate, today);
    localStorage.setItem(LS_KEYS.tallyAbundance, "0");
    localStorage.setItem(LS_KEYS.tallyLack, "0");
    return { abundance: 0, lack: 0 };
  }
  return {
    abundance: Number.parseInt(
      localStorage.getItem(LS_KEYS.tallyAbundance) || "0",
      10,
    ),
    lack: Number.parseInt(localStorage.getItem(LS_KEYS.tallyLack) || "0", 10),
  };
}

export function incrementLocalTally(abundance: boolean): LocalTally {
  const current = getLocalTally();
  const updated = abundance
    ? { ...current, abundance: current.abundance + 1 }
    : { ...current, lack: current.lack + 1 };
  localStorage.setItem(LS_KEYS.tallyAbundance, String(updated.abundance));
  localStorage.setItem(LS_KEYS.tallyLack, String(updated.lack));
  localStorage.setItem(LS_KEYS.tallyDate, getTodayKey());
  return updated;
}

// ─── User Profile ─────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  const query = useQuery<import("../backend").Type | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
    staleTime: STALE_5MIN,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveUserProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: import("../backend").Type) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
    onError: (err: unknown) => {
      console.error("[useSaveUserProfile]", err);
    },
  });
}

// ─── Goals ────────────────────────────────────────────────────────────────────

export function useGetGoals() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<import("../backend").Type__6[]>({
    queryKey: ["goals"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getGoals();
    },
    enabled: !!actor && !isFetching,
    staleTime: STALE_5MIN,
  });
}

export function useGetGoalsByType(goalType: GoalType) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<import("../backend").Type__6[]>({
    queryKey: ["goalsByType", goalType],
    queryFn: async () => {
      if (!actor) return [];
      return (
        actor as unknown as import("../backend").backendInterface
      ).getGoalsByType(goalType);
    },
    enabled: !!actor && !isFetching,
    staleTime: STALE_5MIN,
  });
}

export function useAddGoal() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      text,
      goalType,
    }: { text: string; goalType: GoalType }) => {
      if (!actor) throw new Error("Actor not available");
      return (
        actor as unknown as import("../backend").backendInterface
      ).addGoal(text, goalType);
    },
    onSuccess: (_data, { goalType }) => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["goalsByType", goalType] });
    },
    onError: (err: unknown) => {
      console.error("[useAddGoal]", err);
    },
  });
}

export function useUpdateGoal() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, text }: { id: bigint; text: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateGoal(id, text);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["goalsByType"] });
    },
    onError: (err: unknown) => {
      console.error("[useUpdateGoal]", err);
    },
  });
}

export function useGetAiTipsForGoal() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async ({
      goalText,
      goalType,
    }: { goalText: string; goalType: GoalType }) => {
      if (!actor) throw new Error("Actor not available");
      return (
        actor as unknown as import("../backend").backendInterface
      ).getAiTipsForGoal(goalText, goalType);
    },
    onError: (err: unknown) => {
      console.error("[useGetAiTipsForGoal]", err);
    },
  });
}

// ─── Affirmations ─────────────────────────────────────────────────────────────

export function useGetAffirmations() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<import("../backend").Type__7[]>({
    queryKey: ["affirmations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAffirmations();
    },
    enabled: !!actor && !isFetching,
    staleTime: STALE_5MIN,
  });
}

export function useAddAffirmation() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      text,
      category,
    }: { text: string; category: Type__8 }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addAffirmation(text, category);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["affirmations"] });
    },
    onError: (err: unknown) => {
      console.error("[useAddAffirmation]", err);
    },
  });
}

export function useToggleFavoriteAffirmation() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.toggleFavoriteAffirmation(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["affirmations"] });
    },
    onError: (err: unknown) => {
      console.error("[useToggleFavoriteAffirmation]", err);
    },
  });
}

// ─── Gratitude ────────────────────────────────────────────────────────────────

export function useGetGratitudeEntries() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<import("../backend").Type__5[]>({
    queryKey: ["gratitudeEntries"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getGratitudeEntries();
    },
    enabled: !!actor && !isFetching,
    staleTime: STALE_5MIN,
  });
}

export function useAddGratitudeEntry() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      items,
      reflection,
    }: { items: string[]; reflection: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addGratitudeEntry(items, reflection);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gratitudeEntries"] });
    },
    onError: (err: unknown) => {
      console.error("[useAddGratitudeEntry]", err);
    },
  });
}

// ─── Mental Diet Tally ────────────────────────────────────────────────────────

/** Returns today's midnight timestamp in milliseconds — consistent key for both query and mutation. */
function getTodayMidnightMs(): bigint {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return BigInt(d.getTime());
}

export function useGetMentalDietTally() {
  const { actor, isFetching } = useActor(createActor);
  const todayMs = getTodayMidnightMs();
  // Include today's date in the queryKey so yesterday's cached data is never shown
  return useQuery<import("../backend").Type__1 | null>({
    queryKey: ["mentalDietTally", todayMs.toString()],
    queryFn: async () => {
      if (!actor) return null;
      const result = await actor.getTodayMentalDietTally(todayMs);
      return result ?? null;
    },
    enabled: !!actor && !isFetching,
    staleTime: 0, // Always refetch fresh on mount — tally changes throughout the day
    retry: 1,
  });
}

export function useUpdateMentalDietTally() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      abundance,
      increment,
    }: { abundance: boolean; increment: boolean }) => {
      if (!actor)
        throw new Error(
          "App is still connecting — please try again in a moment.",
        );
      const todayMs = getTodayMidnightMs();
      await actor.updateMentalDietTally(todayMs, abundance, increment);
    },
    onSuccess: () => {
      const todayMs = getTodayMidnightMs();
      queryClient.invalidateQueries({
        queryKey: ["mentalDietTally", todayMs.toString()],
      });
    },
    onError: (err: unknown) => {
      console.error("[useUpdateMentalDietTally]", err);
    },
  });
}

// ─── I AM Resets ──────────────────────────────────────────────────────────────

export function useGetRecentIAmResets() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<import("../backend").Type__3[]>({
    queryKey: ["iAmResets"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRecentIAmResets(BigInt(10));
    },
    enabled: !!actor && !isFetching,
    staleTime: STALE_5MIN,
  });
}

export function useAddIAmReset() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      oldFeeling,
      newIdentity,
    }: { oldFeeling: string; newIdentity: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addIAmReset(oldFeeling, newIdentity);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["iAmResets"] });
    },
    onError: (err: unknown) => {
      console.error("[useAddIAmReset]", err);
    },
  });
}

// ─── Script Doctor ────────────────────────────────────────────────────────────

export function useGetScriptDoctorEntries() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<import("../backend").Type__2[]>({
    queryKey: ["scriptDoctorEntries"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getScriptDoctorEntries();
    },
    enabled: !!actor && !isFetching,
    staleTime: STALE_5MIN,
  });
}

export function useAddScriptDoctorEntry() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      badScene,
      goodScene,
      revisedScript,
    }: {
      badScene: string;
      goodScene: string;
      revisedScript: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addScriptDoctorEntry(badScene, goodScene, revisedScript);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scriptDoctorEntries"] });
    },
    onError: (err: unknown) => {
      console.error("[useAddScriptDoctorEntry]", err);
    },
  });
}

// ─── Vision Board ─────────────────────────────────────────────────────────────

export function useAddVisionBoardItem() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      imageKey,
    }: { title: string; imageKey: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addVisionBoardItem(title, imageKey);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["visionBoardItems"] });
    },
    onError: (err: unknown) => {
      console.error("[useAddVisionBoardItem]", err);
    },
  });
}

export function useReorderVisionBoardItem() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      newPosition,
    }: { id: bigint; newPosition: bigint }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.reorderVisionBoardItem(id, newPosition);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["visionBoardItems"] });
    },
    onError: (err: unknown) => {
      console.error("[useReorderVisionBoardItem]", err);
    },
  });
}

// ─── Increment 369 Session Count ──────────────────────────────────────────────

export function useIncrement369SessionCount() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return (
        actor as unknown as import("../backend").backendInterface
      ).increment369SessionCount();
    },
    onError: (err: unknown) => {
      console.error("[useIncrement369SessionCount]", err);
    },
  });
}

// ─── Growth Stats ─────────────────────────────────────────────────────────────

const EMPTY_STATS: import("../backend").GrowthStats = {
  totalAffirmations: BigInt(0),
  totalGoals: BigInt(0),
  totalSessions: BigInt(0),
};

export function useGetGrowthStats() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<import("../backend").GrowthStats>({
    queryKey: ["growthStats"],
    queryFn: async () => {
      if (!actor) return EMPTY_STATS;
      try {
        return await (
          actor as unknown as import("../backend").backendInterface
        ).getGrowthStats();
      } catch {
        return EMPTY_STATS;
      }
    },
    enabled: !!actor && !isFetching,
    staleTime: STALE_5MIN,
    retry: false,
  });
}

// ─── Milestone Badges ─────────────────────────────────────────────────────────

export function useGetMilestoneBadges(
  streakCount: number,
  totalAffirmations = 0,
  goalsCompleted = 0,
) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<import("../backend").MilestoneBadge[]>({
    queryKey: [
      "milestoneBadges",
      streakCount,
      totalAffirmations,
      goalsCompleted,
    ],
    queryFn: async () => {
      if (!actor) return [];
      return (
        actor as unknown as import("../backend").backendInterface
      ).getMilestoneBadges(
        BigInt(streakCount),
        BigInt(totalAffirmations),
        BigInt(goalsCompleted),
      );
    },
    enabled: !!actor && !isFetching,
    staleTime: STALE_5MIN,
  });
}

// ─── Streak (localStorage) ────────────────────────────────────────────────────

export function getStreakData(): { streak: number; lastActive: string | null } {
  const streak = Number.parseInt(
    localStorage.getItem(LS_KEYS.streak) || "0",
    10,
  );
  const lastActive = localStorage.getItem(LS_KEYS.lastActive);
  return { streak, lastActive };
}

export function updateStreak(): void {
  const today = new Date().toDateString();
  const { streak, lastActive } = getStreakData();
  if (lastActive === today) return;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = yesterday.toDateString();
  const newStreak = lastActive === yStr ? streak + 1 : 1;
  localStorage.setItem(LS_KEYS.streak, String(newStreak));
  localStorage.setItem(LS_KEYS.lastActive, today);
  // Track active days
  const days: string[] = JSON.parse(
    localStorage.getItem(LS_KEYS.activeDays) || "[]",
  );
  if (!days.includes(today)) {
    days.push(today);
    localStorage.setItem(LS_KEYS.activeDays, JSON.stringify(days));
  }
}

export function getActiveDays(): string[] {
  return JSON.parse(localStorage.getItem(LS_KEYS.activeDays) || "[]");
}

// ─── Life Goals ───────────────────────────────────────────────────────────────

export type LifeGoal = import("../backend").Type__4;

export function useGetLifeGoals() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<import("../backend").Type__4[]>({
    queryKey: ["lifeGoals"],
    queryFn: async () => {
      if (!actor) return [];
      return (
        actor as unknown as import("../backend").backendInterface
      ).getLifeGoals();
    },
    enabled: !!actor && !isFetching,
    staleTime: STALE_5MIN,
  });
}

export function useAddLifeGoal() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      myPlan,
    }: { title: string; myPlan: string }) => {
      if (!actor) throw new Error("Actor not available");
      return (
        actor as unknown as import("../backend").backendInterface
      ).addLifeGoal(title, myPlan);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lifeGoals"] });
    },
    onError: (err: unknown) => {
      console.error("[useAddLifeGoal]", err);
    },
  });
}

export function useUpdateLifeGoalPlan() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, myPlan }: { id: bigint; myPlan: string }) => {
      if (!actor) throw new Error("Actor not available");
      return (
        actor as unknown as import("../backend").backendInterface
      ).updateLifeGoalPlan(id, myPlan);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lifeGoals"] });
    },
    onError: (err: unknown) => {
      console.error("[useUpdateLifeGoalPlan]", err);
    },
  });
}

export function useUpdateLifeGoalEvidence() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      evidenceText,
      evidenceImageKey,
    }: { id: bigint; evidenceText: string; evidenceImageKey: string }) => {
      if (!actor) throw new Error("Actor not available");
      return (
        actor as unknown as import("../backend").backendInterface
      ).updateLifeGoalEvidence(id, evidenceText, evidenceImageKey);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lifeGoals"] });
    },
    onError: (err: unknown) => {
      console.error("[useUpdateLifeGoalEvidence]", err);
    },
  });
}

export function useDeleteLifeGoal() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return (
        actor as unknown as import("../backend").backendInterface
      ).deleteLifeGoal(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lifeGoals"] });
    },
    onError: (err: unknown) => {
      console.error("[useDeleteLifeGoal]", err);
    },
  });
}

export function useFetchAiPlan() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      goalId,
      goalTitle,
    }: { goalId: bigint; goalTitle: string }) => {
      if (!actor) throw new Error("Actor not available");
      return (
        actor as unknown as import("../backend").backendInterface
      ).fetchAndSaveAiPlan(goalId, goalTitle);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lifeGoals"] });
    },
    onError: (err: unknown) => {
      console.error("[useFetchAiPlan]", err);
    },
  });
}
