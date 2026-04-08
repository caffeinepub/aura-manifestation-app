import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, Flame, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const JOURNAL_KEY = "aura_journal_entries";

interface JournalEntry {
  id: string;
  method: string;
  affirmation: string;
  reps: number;
  date: string;
}

function saveJournalEntry(entry: Omit<JournalEntry, "id">) {
  const entries: JournalEntry[] = JSON.parse(
    localStorage.getItem(JOURNAL_KEY) || "[]",
  );
  entries.unshift({ ...entry, id: Date.now().toString() });
  localStorage.setItem(JOURNAL_KEY, JSON.stringify(entries.slice(0, 100)));
}

function getJournalEntries(): JournalEntry[] {
  return JSON.parse(localStorage.getItem(JOURNAL_KEY) || "[]");
}

export default function JournalPage() {
  // Free Write
  const [freeAffirmation, setFreeAffirmation] = useState("");
  const [freeRepsTarget, setFreeRepsTarget] = useState(3);
  const [freeRepsCount, setFreeRepsCount] = useState(0);
  const [freeCurrentText, setFreeCurrentText] = useState("");
  const [freePulsing, setFreePulsing] = useState(false);

  // 369
  const [method369Affirmation, setMethod369Affirmation] = useState("");
  const [reps369, setReps369] = useState(0);
  const [text369, setText369] = useState("");

  // 55x5
  const [method55Affirmation, setMethod55Affirmation] = useState("");
  const [reps55, setReps55] = useState(0);
  const [text55, setText55] = useState("");
  const day55Key = `aura_55x5_day_${method55Affirmation.slice(0, 20)}`;
  const [day55, setDay55] = useState(() =>
    Number.parseInt(localStorage.getItem(day55Key) || "1", 10),
  );

  const getTimeOfDay = () => {
    const h = new Date().getHours();
    if (h < 12) return { label: "Morning", reps: 3 };
    if (h < 18) return { label: "Afternoon", reps: 6 };
    return { label: "Night", reps: 9 };
  };

  const timeInfo = getTimeOfDay();

  const handleFreeWrite = () => {
    if (!freeAffirmation.trim()) {
      toast.error("Enter an affirmation first");
      return;
    }
    if (
      freeCurrentText
        .toLowerCase()
        .includes(freeAffirmation.toLowerCase().slice(0, 5))
    ) {
      const next = freeRepsCount + 1;
      setFreeRepsCount(next);
      setFreeCurrentText("");
      setFreePulsing(true);
      setTimeout(() => setFreePulsing(false), 300);
      if (next >= freeRepsTarget) {
        saveJournalEntry({
          method: "Free Write",
          affirmation: freeAffirmation,
          reps: next,
          date: new Date().toISOString(),
        });
        toast.success(`✨ ${next} reps complete! Written to your journal.`);
        setFreeRepsCount(0);
        setFreeAffirmation("");
      }
    } else {
      toast.error("Write your affirmation exactly");
    }
  };

  const handle369Write = () => {
    if (!method369Affirmation.trim()) {
      toast.error("Enter your affirmation");
      return;
    }
    const next = reps369 + 1;
    setReps369(next);
    setText369("");
    if (next >= timeInfo.reps) {
      saveJournalEntry({
        method: "369 Method",
        affirmation: method369Affirmation,
        reps: next,
        date: new Date().toISOString(),
      });
      toast.success(`✨ ${timeInfo.reps}x complete for ${timeInfo.label}!`);
      setReps369(0);
    }
  };

  const handle55Write = () => {
    if (!method55Affirmation.trim()) {
      toast.error("Enter your affirmation");
      return;
    }
    const next = reps55 + 1;
    setReps55(next);
    setText55("");
    if (next >= 55) {
      const nextDay = day55 + 1;
      const newDay = nextDay > 5 ? 1 : nextDay;
      localStorage.setItem(day55Key, String(newDay));
      setDay55(newDay);
      saveJournalEntry({
        method: "55x5",
        affirmation: method55Affirmation,
        reps: 55,
        date: new Date().toISOString(),
      });
      toast.success(
        nextDay > 5
          ? "✨ 55x5 complete! Congratulations!"
          : `✨ Day ${day55} done! ${5 - day55} days remaining.`,
      );
      setReps55(0);
    }
  };

  const repOptions = [3, 6, 9, 21, 55];
  const entries = getJournalEntries().slice(0, 5);

  return (
    <div className="flex flex-col gap-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-2xl gradient-mint flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-mint-700" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">
              Manifestation Journal
            </h1>
            <p className="text-muted-foreground text-sm">
              Write it until it becomes your reality
            </p>
          </div>
        </div>
      </motion.div>

      <Tabs defaultValue="free" className="w-full">
        <TabsList
          className="rounded-full bg-mint-50 p-1 mb-6"
          data-ocid="journal.tab"
        >
          <TabsTrigger
            value="free"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-soft"
          >
            Free Write
          </TabsTrigger>
          <TabsTrigger
            value="369"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-soft"
          >
            369 Method
          </TabsTrigger>
          <TabsTrigger
            value="55x5"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-soft"
          >
            55x5 Method
          </TabsTrigger>
        </TabsList>

        {/* Free Write */}
        <TabsContent value="free" className="mt-0">
          <div className="aura-card p-6 flex flex-col gap-6">
            <div>
              <label
                htmlFor="free-affirmation"
                className="text-sm font-semibold text-foreground mb-2 block"
              >
                Your Affirmation
              </label>
              <input
                id="free-affirmation"
                data-ocid="journal.input"
                type="text"
                placeholder="I am thriving in my purpose..."
                value={freeAffirmation}
                onChange={(e) => setFreeAffirmation(e.target.value)}
                className="w-full border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-mint-300 bg-white"
              />
            </div>

            <div>
              <p className="text-sm font-semibold text-foreground mb-2">
                Repetitions Target
              </p>
              <div className="flex gap-2 flex-wrap">
                {repOptions.map((r) => (
                  <button
                    type="button"
                    key={r}
                    data-ocid="journal.toggle"
                    onClick={() => setFreeRepsTarget(r)}
                    className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                      freeRepsTarget === r
                        ? "bg-foreground text-white"
                        : "bg-mint-50 text-muted-foreground hover:bg-mint-100"
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>

            {/* Counter */}
            <div className="text-center py-4">
              <div
                className={`text-7xl font-extrabold text-mint-600 tabular-nums ${freePulsing ? "count-pulse" : ""}`}
              >
                {freeRepsCount}
              </div>
              <div className="text-muted-foreground text-sm mt-1">
                of {freeRepsTarget}
              </div>
              <Progress
                value={(freeRepsCount / freeRepsTarget) * 100}
                className="mt-3 h-2 rounded-full bg-mint-100"
              />
            </div>

            <div>
              <p className="text-sm font-semibold text-foreground mb-2">
                Write it:{" "}
                <span className="text-muted-foreground font-normal">
                  (copy your affirmation below)
                </span>
              </p>
              <Textarea
                data-ocid="journal.textarea"
                placeholder={
                  freeAffirmation || "Write your affirmation here..."
                }
                value={freeCurrentText}
                onChange={(e) => setFreeCurrentText(e.target.value)}
                className="rounded-xl resize-none min-h-[80px]"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleFreeWrite();
                  }
                }}
              />
            </div>

            <div className="flex gap-3">
              <Button
                data-ocid="journal.primary_button"
                onClick={handleFreeWrite}
                className="btn-pill flex-1 bg-foreground text-white hover:bg-foreground/90"
              >
                Written ✓ (Enter)
              </Button>
              <Button
                variant="outline"
                data-ocid="journal.secondary_button"
                onClick={() => {
                  setFreeRepsCount(0);
                  setFreeCurrentText("");
                }}
                className="btn-pill"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* 369 Method */}
        <TabsContent value="369" className="mt-0">
          <div className="aura-card p-6 flex flex-col gap-6">
            <div className="gradient-mint rounded-2xl p-4 flex items-center justify-between">
              <div>
                <p className="font-bold text-mint-700">
                  Current Session: {timeInfo.label}
                </p>
                <p className="text-mint-600 text-sm">
                  Write your affirmation {timeInfo.reps} times
                </p>
              </div>
              <div className="text-4xl font-extrabold text-mint-700">
                {timeInfo.reps}x
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { t: "Morning", r: 3 },
                { t: "Afternoon", r: 6 },
                { t: "Night", r: 9 },
              ].map((s) => (
                <div
                  key={s.t}
                  className={`rounded-2xl p-3 text-center border-2 ${
                    s.t === timeInfo.label
                      ? "border-mint-400 bg-mint-50"
                      : "border-border bg-white"
                  }`}
                >
                  <p className="font-semibold text-sm text-foreground">{s.t}</p>
                  <p className="text-2xl font-extrabold text-mint-600">
                    {s.r}x
                  </p>
                </div>
              ))}
            </div>

            <div>
              <label
                htmlFor="affirmation-369-journal"
                className="text-sm font-semibold text-foreground mb-2 block"
              >
                Your Affirmation
              </label>
              <input
                id="affirmation-369-journal"
                data-ocid="journal.input"
                type="text"
                placeholder="I am manifesting my dream life..."
                value={method369Affirmation}
                onChange={(e) => setMethod369Affirmation(e.target.value)}
                className="w-full border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-mint-300 bg-white"
              />
            </div>

            <div className="text-center py-2">
              <div className="text-7xl font-extrabold text-mint-600 tabular-nums">
                {reps369}
              </div>
              <div className="text-muted-foreground text-sm mt-1">
                of {timeInfo.reps}
              </div>
              <Progress
                value={(reps369 / timeInfo.reps) * 100}
                className="mt-3 h-2 rounded-full bg-mint-100"
              />
            </div>

            <Textarea
              data-ocid="journal.textarea"
              placeholder={method369Affirmation || "Write your affirmation..."}
              value={text369}
              onChange={(e) => setText369(e.target.value)}
              className="rounded-xl resize-none min-h-[80px]"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handle369Write();
                }
              }}
            />

            <Button
              data-ocid="journal.primary_button"
              onClick={handle369Write}
              className="btn-pill bg-foreground text-white hover:bg-foreground/90"
            >
              Written ✓
            </Button>
          </div>
        </TabsContent>

        {/* 55x5 Method */}
        <TabsContent value="55x5" className="mt-0">
          <div className="aura-card p-6 flex flex-col gap-6">
            <div className="gradient-blue rounded-2xl p-4">
              <p className="font-bold text-sky-700 mb-1">55x5 Method</p>
              <p className="text-sky-600 text-sm">
                Write one affirmation 55 times for 5 consecutive days
              </p>
            </div>

            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map((d) => (
                <div
                  key={d}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                    d < day55
                      ? "bg-mint-400 border-mint-400 text-white"
                      : d === day55
                        ? "bg-mint-200 border-mint-400 text-mint-700"
                        : "bg-white border-border text-muted-foreground"
                  }`}
                >
                  {d < day55 ? "✓" : d}
                </div>
              ))}
            </div>

            <div>
              <label
                htmlFor="affirmation-55x5-journal"
                className="text-sm font-semibold text-foreground mb-2 block"
              >
                Your Affirmation (Day {day55})
              </label>
              <input
                id="affirmation-55x5-journal"
                data-ocid="journal.input"
                type="text"
                placeholder="I am my highest self..."
                value={method55Affirmation}
                onChange={(e) => setMethod55Affirmation(e.target.value)}
                className="w-full border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-200 bg-white"
              />
            </div>

            <div className="text-center py-2">
              <div className="text-7xl font-extrabold text-sky-500 tabular-nums">
                {reps55}
              </div>
              <div className="text-muted-foreground text-sm mt-1">of 55</div>
              <Progress
                value={(reps55 / 55) * 100}
                className="mt-3 h-2 rounded-full bg-sky-100"
              />
            </div>

            <Textarea
              data-ocid="journal.textarea"
              placeholder={
                method55Affirmation || "Write your affirmation 55 times..."
              }
              value={text55}
              onChange={(e) => setText55(e.target.value)}
              className="rounded-xl resize-none min-h-[80px]"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handle55Write();
                }
              }}
            />

            <Button
              data-ocid="journal.primary_button"
              onClick={handle55Write}
              className="btn-pill bg-foreground text-white hover:bg-foreground/90"
            >
              Written ✓
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* Recent Entries */}
      {entries.length > 0 && (
        <div>
          <h2 className="font-bold text-foreground text-base mb-4">
            Recent Journal Entries
          </h2>
          <div className="flex flex-col gap-3">
            {entries.map((entry, i) => (
              <motion.div
                key={entry.id}
                data-ocid={`journal.item.${i + 1}`}
                className="aura-card p-4 flex items-start justify-between gap-4"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * i }}
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">
                    {entry.affirmation}
                  </p>
                  <p className="text-muted-foreground text-xs mt-0.5">
                    {entry.method} · {entry.reps}x ·{" "}
                    {new Date(entry.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-mint-100 flex items-center justify-center text-mint-600 text-xs font-bold">
                  {entry.reps}x
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
