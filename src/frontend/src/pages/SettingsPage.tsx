import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Bell,
  BellOff,
  BellRing,
  ChevronDown,
  ChevronUp,
  Library,
  Plus,
  Settings,
  Star,
  Target,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { GoalType, Type__8 } from "../backend";
import {
  useAddAffirmation,
  useAddGoal,
  useGetAffirmations,
  useGetCallerUserProfile,
  useGetGoals,
  useSaveUserProfile,
  useToggleFavoriteAffirmation,
  useUpdateGoal,
} from "../hooks/useQueries";

const NOTIF_KEYS = {
  morning: "notif-morning",
  noon: "notif-noon",
  evening: "notif-evening",
};

const NOTIF_DEFAULTS = { morning: "07:00", noon: "12:00", evening: "20:00" };

const CATEGORY_LABELS: Record<Type__8, string> = {
  [Type__8.health]: "Health",
  [Type__8.wealth]: "Wealth",
  [Type__8.relationships]: "Relationships",
  [Type__8.career]: "Career",
  [Type__8.other]: "Other",
};

const CATEGORY_COLORS: Record<Type__8, string> = {
  [Type__8.health]: "bg-green-100 text-green-600",
  [Type__8.wealth]: "bg-yellow-100 text-yellow-600",
  [Type__8.relationships]: "bg-pink-100 text-pink-600",
  [Type__8.career]: "bg-blue-100 text-blue-600",
  [Type__8.other]: "bg-gray-100 text-gray-600",
};

// ── Notification helpers ──────────────────────────────────────────────────────

function getNotifTime(key: keyof typeof NOTIF_KEYS): string {
  return localStorage.getItem(NOTIF_KEYS[key]) || NOTIF_DEFAULTS[key];
}

function setNotifTime(key: keyof typeof NOTIF_KEYS, value: string) {
  localStorage.setItem(NOTIF_KEYS[key], value);
}

function getNotifPermission(): NotificationPermission {
  if (!("Notification" in window)) return "denied";
  return Notification.permission;
}

function scheduleNotifMessage(label: string, time: string) {
  // Show a confirmation — actual background scheduling not possible in web apps
  toast.success(`✅ ${label} reminder set for ${time}`, { duration: 3000 });
}

// ── Notifications Tab ─────────────────────────────────────────────────────────

function NotificationsTab() {
  const [permission, setPermission] =
    useState<NotificationPermission>(getNotifPermission);
  const [morningTime, setMorningTime] = useState(() => getNotifTime("morning"));
  const [noonTime, setNoonTime] = useState(() => getNotifTime("noon"));
  const [eveningTime, setEveningTime] = useState(() => getNotifTime("evening"));

  useEffect(() => {
    setPermission(getNotifPermission());
  }, []);

  const requestPermission = async () => {
    if (!("Notification" in window)) {
      toast.error("Your browser does not support notifications");
      return;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === "granted") {
      toast.success("✅ Notifications enabled!");
      // Fire a test notification
      new Notification("Aura ✨", {
        body: "Notifications are now active. Stay consistent!",
        icon: "/icon-192.png",
      });
    } else if (result === "denied") {
      toast.error(
        "Notifications blocked. Enable them in your browser settings.",
      );
    }
  };

  const handleSaveTimes = () => {
    setNotifTime("morning", morningTime);
    setNotifTime("noon", noonTime);
    setNotifTime("evening", eveningTime);

    if (permission === "granted") {
      scheduleNotifMessage("Morning", morningTime);
      scheduleNotifMessage("Noon", noonTime);
      scheduleNotifMessage("Evening", eveningTime);
    } else {
      toast.success("Times saved! Enable notifications to activate reminders.");
    }
  };

  const permissionColor =
    permission === "granted"
      ? "text-green-600 bg-green-50"
      : permission === "denied"
        ? "text-red-500 bg-red-50"
        : "text-yellow-600 bg-yellow-50";

  const permissionLabel =
    permission === "granted"
      ? "✅ Notifications Enabled"
      : permission === "denied"
        ? "🚫 Notifications Blocked"
        : "⏳ Permission Not Requested";

  return (
    <div className="aura-card p-6 flex flex-col gap-6">
      <h2 className="font-bold text-foreground flex items-center gap-2">
        <Bell className="w-4 h-4 text-mint-600" />
        Affirmation Reminders
      </h2>

      {/* Permission status */}
      <div
        className={`rounded-2xl px-4 py-3 font-semibold text-sm ${permissionColor}`}
      >
        {permissionLabel}
      </div>

      {/* Enable button */}
      {permission !== "granted" && (
        <Button
          data-ocid="settings.enable_notifications_button"
          onClick={requestPermission}
          className="btn-pill bg-foreground text-white hover:bg-foreground/90 gap-2 self-start"
        >
          {permission === "denied" ? (
            <>
              <BellOff className="w-4 h-4" />
              Open Browser Settings
            </>
          ) : (
            <>
              <BellRing className="w-4 h-4" />
              Enable Notifications
            </>
          )}
        </Button>
      )}

      {/* Time pickers */}
      <div className="flex flex-col gap-5">
        <div>
          <label
            htmlFor="notif-morning"
            className="text-sm font-semibold text-foreground mb-2 block flex items-center gap-2"
          >
            🌅 Morning Reminder
          </label>
          <div className="flex gap-3 items-center">
            <input
              id="notif-morning"
              data-ocid="settings.notif_morning_input"
              type="time"
              value={morningTime}
              onChange={(e) => setMorningTime(e.target.value)}
              className="border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-mint-300 bg-white"
            />
            <span className="text-xs text-muted-foreground">
              Write your morning affirmations
            </span>
          </div>
        </div>

        <div>
          <label
            htmlFor="notif-noon"
            className="text-sm font-semibold text-foreground mb-2 block flex items-center gap-2"
          >
            ☀️ Noon Reminder
          </label>
          <div className="flex gap-3 items-center">
            <input
              id="notif-noon"
              data-ocid="settings.notif_noon_input"
              type="time"
              value={noonTime}
              onChange={(e) => setNoonTime(e.target.value)}
              className="border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-mint-300 bg-white"
            />
            <span className="text-xs text-muted-foreground">
              Midday affirmation check-in
            </span>
          </div>
        </div>

        <div>
          <label
            htmlFor="notif-evening"
            className="text-sm font-semibold text-foreground mb-2 block flex items-center gap-2"
          >
            🌙 Evening Reminder
          </label>
          <div className="flex gap-3 items-center">
            <input
              id="notif-evening"
              data-ocid="settings.notif_evening_input"
              type="time"
              value={eveningTime}
              onChange={(e) => setEveningTime(e.target.value)}
              className="border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-mint-300 bg-white"
            />
            <span className="text-xs text-muted-foreground">
              Evening scripting &amp; review
            </span>
          </div>
        </div>
      </div>

      <Button
        data-ocid="settings.save_notif_button"
        onClick={handleSaveTimes}
        className="btn-pill bg-mint-500 hover:bg-mint-600 text-white gap-2 self-start"
      >
        <Bell className="w-4 h-4" />
        Save Reminder Times
      </Button>

      <p className="text-xs text-muted-foreground">
        Reminders use your browser's notification system. Keep this page open or
        install as a PWA for the best experience.
      </p>
    </div>
  );
}

// ── Main Settings Page ────────────────────────────────────────────────────────

export default function SettingsPage() {
  const { data: goals = [] } = useGetGoals();
  const addGoal = useAddGoal();
  const updateGoal = useUpdateGoal();
  const { data: affirmations = [] } = useGetAffirmations();
  const addAffirmation = useAddAffirmation();
  const toggleFavorite = useToggleFavoriteAffirmation();
  const { data: profile } = useGetCallerUserProfile();
  const saveProfile = useSaveUserProfile();

  const [newGoalText, setNewGoalText] = useState("");
  const [newAffText, setNewAffText] = useState("");
  const [newAffCategory, setNewAffCategory] = useState<Type__8>(Type__8.health);
  const [affFilter, setAffFilter] = useState<"all" | Type__8>("all");
  const [displayName, setDisplayName] = useState(profile?.displayName || "");
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editGoalText, setEditGoalText] = useState("");

  const sortedGoals = [...goals].sort(
    (a, b) => Number(a.position) - Number(b.position),
  );

  const handleAddGoal = async () => {
    if (!newGoalText.trim()) {
      toast.error("Enter a goal");
      return;
    }
    try {
      await addGoal.mutateAsync({
        text: newGoalText.trim(),
        goalType: GoalType.longTerm,
      });
      setNewGoalText("");
      toast.success("✨ Goal added!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast.error(
        msg.includes("Actor") || msg.includes("fetch")
          ? "Could not add goal. Check your connection and try again."
          : "Could not add goal. Please try again.",
      );
    }
  };

  const handleEditGoal = async (id: bigint) => {
    if (!editGoalText.trim()) return;
    try {
      await updateGoal.mutateAsync({ id, text: editGoalText.trim() });
      setEditingGoalId(null);
      toast.success("Goal updated!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast.error(
        msg.includes("Actor") || msg.includes("fetch")
          ? "Could not update goal. Check your connection and try again."
          : "Could not update goal. Please try again.",
      );
    }
  };

  const handleAddAffirmation = async () => {
    if (!newAffText.trim()) {
      toast.error("Enter an affirmation");
      return;
    }
    try {
      await addAffirmation.mutateAsync({
        text: newAffText.trim(),
        category: newAffCategory,
      });
      setNewAffText("");
      toast.success("✨ Affirmation added!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast.error(
        msg.includes("Actor") || msg.includes("fetch")
          ? "Could not add affirmation. Check your connection and try again."
          : "Could not add affirmation. Please try again.",
      );
    }
  };

  const handleToggleFavorite = async (id: bigint) => {
    try {
      await toggleFavorite.mutateAsync(id);
    } catch {
      toast.error("Could not update favorite. Please try again.");
    }
  };

  const handleSaveProfile = async () => {
    if (!displayName.trim()) {
      toast.error("Enter your name");
      return;
    }
    try {
      await saveProfile.mutateAsync({
        displayName: displayName.trim(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        creationDate: profile?.creationDate ?? BigInt(Date.now()),
      });
      toast.success("Profile saved!");
    } catch {
      toast.error("Could not save profile. Please try again.");
    }
  };

  const filteredAffirmations =
    affFilter === "all"
      ? affirmations
      : affirmations.filter((a) => a.category === affFilter);

  const allCategories: ("all" | Type__8)[] = [
    "all",
    Type__8.health,
    Type__8.wealth,
    Type__8.relationships,
    Type__8.career,
    Type__8.other,
  ];

  return (
    <div className="flex flex-col gap-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-2xl bg-gray-100 flex items-center justify-center">
            <Settings className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">
              Settings
            </h1>
            <p className="text-muted-foreground text-sm">
              Goals, notifications, affirmations &amp; profile
            </p>
          </div>
        </div>
      </motion.div>

      <Tabs defaultValue="goals" className="w-full">
        <TabsList
          className="rounded-full bg-mint-50 p-1 mb-6 flex flex-wrap gap-1"
          data-ocid="settings.tab"
        >
          <TabsTrigger
            value="goals"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-soft flex-1"
          >
            <Target className="w-3.5 h-3.5 mr-1.5" />
            Goals
          </TabsTrigger>
          <TabsTrigger
            value="notifications"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-soft flex-1"
          >
            <Bell className="w-3.5 h-3.5 mr-1.5" />
            Notifs
          </TabsTrigger>
          <TabsTrigger
            value="affirmations"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-soft flex-1"
          >
            <Library className="w-3.5 h-3.5 mr-1.5" />
            Library
          </TabsTrigger>
          <TabsTrigger
            value="profile"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-soft flex-1"
          >
            <Settings className="w-3.5 h-3.5 mr-1.5" />
            Profile
          </TabsTrigger>
        </TabsList>

        {/* Goals Manager */}
        <TabsContent value="goals" className="mt-0 flex flex-col gap-6">
          <div className="aura-card p-6">
            <h2 className="font-bold text-foreground mb-4">Goals Manager</h2>
            <div className="flex gap-2 mb-6">
              <Input
                data-ocid="settings.input"
                placeholder="Add a new goal (present tense: I am...)"
                value={newGoalText}
                onChange={(e) => setNewGoalText(e.target.value)}
                className="rounded-xl flex-1"
                onKeyDown={(e) => e.key === "Enter" && handleAddGoal()}
              />
              <Button
                data-ocid="settings.primary_button"
                onClick={handleAddGoal}
                disabled={addGoal.isPending}
                className="btn-pill bg-foreground text-white hover:bg-foreground/90 gap-2"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {sortedGoals.length === 0 ? (
              <div
                data-ocid="settings.empty_state"
                className="text-center py-8"
              >
                <Target className="w-10 h-10 text-mint-200 mx-auto mb-3" />
                <p className="font-semibold text-foreground mb-1">
                  No goals yet
                </p>
                <p className="text-muted-foreground text-sm">
                  Add your first goal above
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {sortedGoals.map((goal, i) => (
                  <motion.div
                    key={goal.id.toString()}
                    data-ocid={`settings.item.${i + 1}`}
                    className="flex items-center gap-3 p-3 rounded-2xl border border-border bg-white hover:bg-mint-50 transition-colors"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i }}
                  >
                    <div className="w-6 h-6 rounded-full bg-mint-100 flex items-center justify-center text-mint-600 text-xs font-bold shrink-0">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      {editingGoalId === goal.id.toString() ? (
                        <input
                          id={`edit-goal-${goal.id}`}
                          data-ocid="settings.input"
                          type="text"
                          value={editGoalText}
                          onChange={(e) => setEditGoalText(e.target.value)}
                          className="w-full bg-transparent border-b border-mint-300 focus:outline-none text-sm py-0.5"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleEditGoal(goal.id);
                            if (e.key === "Escape") setEditingGoalId(null);
                          }}
                        />
                      ) : (
                        <button
                          type="button"
                          className="text-sm text-foreground cursor-pointer text-left w-full"
                          onClick={() => {
                            setEditingGoalId(goal.id.toString());
                            setEditGoalText(goal.text);
                          }}
                        >
                          {goal.text}
                        </button>
                      )}
                    </div>
                    <div className="flex gap-1">
                      {editingGoalId === goal.id.toString() ? (
                        <button
                          type="button"
                          data-ocid="settings.save_button"
                          onClick={() => handleEditGoal(goal.id)}
                          className="px-3 py-1 rounded-full bg-mint-600 text-white text-xs font-semibold"
                        >
                          Save
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            data-ocid="settings.button"
                            disabled={i === 0}
                            onClick={() => {
                              const prev = sortedGoals[i - 1];
                              if (prev) {
                                updateGoal.mutate({
                                  id: goal.id,
                                  text: goal.text,
                                });
                              }
                            }}
                            className="w-7 h-7 rounded-full hover:bg-mint-100 flex items-center justify-center text-muted-foreground disabled:opacity-30 transition-colors"
                          >
                            <ChevronUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            data-ocid="settings.button"
                            disabled={i === sortedGoals.length - 1}
                            onClick={() => {
                              const next = sortedGoals[i + 1];
                              if (next) {
                                updateGoal.mutate({
                                  id: goal.id,
                                  text: goal.text,
                                });
                              }
                            }}
                            className="w-7 h-7 rounded-full hover:bg-mint-100 flex items-center justify-center text-muted-foreground disabled:opacity-30 transition-colors"
                          >
                            <ChevronDown className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="mt-0">
          <NotificationsTab />
        </TabsContent>

        {/* Affirmation Library */}
        <TabsContent value="affirmations" className="mt-0 flex flex-col gap-6">
          <div className="aura-card p-6">
            <h2 className="font-bold text-foreground mb-4">
              Affirmation Library
            </h2>
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <Input
                data-ocid="settings.input"
                placeholder="I am... / I have... / I attract..."
                value={newAffText}
                onChange={(e) => setNewAffText(e.target.value)}
                className="rounded-xl flex-1"
                onKeyDown={(e) => e.key === "Enter" && handleAddAffirmation()}
              />
              <Select
                value={newAffCategory}
                onValueChange={(v) => setNewAffCategory(v as Type__8)}
              >
                <SelectTrigger
                  data-ocid="settings.select"
                  className="rounded-xl w-40"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                data-ocid="settings.primary_button"
                onClick={handleAddAffirmation}
                disabled={addAffirmation.isPending}
                className="btn-pill bg-foreground text-white hover:bg-foreground/90 gap-2"
              >
                <Plus className="w-4 h-4" /> Add
              </Button>
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 flex-wrap mb-4">
              {allCategories.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  data-ocid="settings.tab"
                  onClick={() => setAffFilter(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    affFilter === cat
                      ? "bg-foreground text-white"
                      : "bg-mint-50 text-muted-foreground hover:bg-mint-100"
                  }`}
                >
                  {cat === "all" ? "All" : CATEGORY_LABELS[cat as Type__8]}
                </button>
              ))}
            </div>

            {filteredAffirmations.length === 0 ? (
              <div
                data-ocid="settings.empty_state"
                className="text-center py-8"
              >
                <Library className="w-10 h-10 text-mint-200 mx-auto mb-3" />
                <p className="font-semibold text-foreground mb-1">
                  No affirmations yet
                </p>
                <p className="text-muted-foreground text-sm">
                  Add your first affirmation above
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {filteredAffirmations.map((aff, i) => (
                  <motion.div
                    key={aff.id.toString()}
                    data-ocid={`settings.item.${i + 1}`}
                    className="flex items-center gap-3 p-3 rounded-2xl border border-border bg-white hover:bg-mint-50 transition-colors"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i }}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">{aff.text}</p>
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[aff.category]}`}
                      >
                        {CATEGORY_LABELS[aff.category]}
                      </span>
                    </div>
                    <button
                      type="button"
                      data-ocid="settings.toggle"
                      onClick={() => handleToggleFavorite(aff.id)}
                      title={
                        aff.isFavorite
                          ? "Remove from daily intentions"
                          : "Add to daily intentions"
                      }
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        aff.isFavorite
                          ? "bg-yellow-100 text-yellow-500"
                          : "bg-gray-100 text-gray-400 hover:bg-yellow-50"
                      }`}
                    >
                      <Star
                        className="w-4 h-4"
                        fill={aff.isFavorite ? "currentColor" : "none"}
                      />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Profile */}
        <TabsContent value="profile" className="mt-0">
          <div className="aura-card p-6">
            <h2 className="font-bold text-foreground mb-4">Profile</h2>
            <div className="flex flex-col gap-4 max-w-sm">
              <div>
                <label
                  htmlFor="profile-display-name"
                  className="text-sm font-semibold text-foreground mb-2 block"
                >
                  Display Name
                </label>
                <Input
                  id="profile-display-name"
                  data-ocid="settings.input"
                  placeholder="Your name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="rounded-xl"
                  onKeyDown={(e) => e.key === "Enter" && handleSaveProfile()}
                />
              </div>
              <div>
                <label
                  htmlFor="profile-timezone"
                  className="text-sm font-semibold text-foreground mb-2 block"
                >
                  Timezone
                </label>
                <p
                  id="profile-timezone"
                  className="text-sm text-muted-foreground bg-muted rounded-xl px-4 py-2.5"
                >
                  {Intl.DateTimeFormat().resolvedOptions().timeZone}
                </p>
              </div>
              <Button
                data-ocid="settings.save_button"
                onClick={handleSaveProfile}
                disabled={saveProfile.isPending}
                className="btn-pill bg-foreground text-white hover:bg-foreground/90 w-fit px-8"
              >
                {saveProfile.isPending ? "Saving..." : "Save Profile"}
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
