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
import { Textarea } from "@/components/ui/textarea";
import {
  ChevronDown,
  ChevronUp,
  Plus,
  Scroll,
  Stethoscope,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddScriptDoctorEntry,
  useGetScriptDoctorEntries,
} from "../hooks/useQueries";

const SCRIPTS_KEY = "aura_scripts";

interface Script {
  id: string;
  type: "future_self" | "ideal_day";
  title: string;
  content: string;
  date: string;
}

function getScripts(): Script[] {
  return JSON.parse(localStorage.getItem(SCRIPTS_KEY) || "[]");
}

function saveScript(script: Omit<Script, "id">) {
  const scripts = getScripts();
  scripts.unshift({ ...script, id: Date.now().toString() });
  localStorage.setItem(SCRIPTS_KEY, JSON.stringify(scripts));
}

export default function ScriptsPage() {
  const { data: doctorEntries = [] } = useGetScriptDoctorEntries();
  const addDoctorEntry = useAddScriptDoctorEntry();

  const [scripts, setScripts] = useState<Script[]>(getScripts);
  const [scriptType, setScriptType] = useState<"future_self" | "ideal_day">(
    "future_self",
  );
  const [scriptTitle, setScriptTitle] = useState("");
  const [scriptContent, setScriptContent] = useState("");
  const [expandedScript, setExpandedScript] = useState<string | null>(null);

  // Script Doctor
  const [badScene, setBadScene] = useState("");
  const [goodScene, setGoodScene] = useState("");
  const [expandedDoctor, setExpandedDoctor] = useState<string | null>(null);

  const handleSaveScript = () => {
    if (!scriptTitle.trim() || !scriptContent.trim()) {
      toast.error("Add a title and content for your script");
      return;
    }
    saveScript({
      type: scriptType,
      title: scriptTitle,
      content: scriptContent,
      date: new Date().toISOString(),
    });
    setScripts(getScripts());
    setScriptTitle("");
    setScriptContent("");
    toast.success("✨ Script saved! Your story is being written.");
  };

  const generateRevisedScript = (bad: string, good: string) => {
    return `As I close my eyes and rewrite this moment, I see a different scene unfolding...

The challenge I faced today—"${bad}"—was actually the universe redirecting me toward something greater.

In the revised version of today:
${good}

I feel the energy of this version of events flowing through me. This is the truth of who I am becoming. The original scene was merely a detour, not a destination.

I am not defined by what happened. I am defined by what I choose to become.

I read this aloud, feel it as real, and release the old story. It is done.`;
  };

  const handleScriptDoctor = async () => {
    if (!badScene.trim() || !goodScene.trim()) {
      toast.error("Fill in both scenes");
      return;
    }
    const revised = generateRevisedScript(badScene, goodScene);
    try {
      await addDoctorEntry.mutateAsync({
        badScene: badScene.trim(),
        goodScene: goodScene.trim(),
        revisedScript: revised,
      });
      setBadScene("");
      setGoodScene("");
      toast.success("✨ Script revised! Read it aloud before sleep.");
    } catch {
      toast.error("Failed to save revision");
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  const formatBigDate = (ts: bigint) =>
    new Date(Number(ts)).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  return (
    <div className="flex flex-col gap-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-2xl gradient-blue flex items-center justify-center">
            <Scroll className="w-5 h-5 text-sky-600" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">
              Scripts & Story Doctor
            </h1>
            <p className="text-muted-foreground text-sm">
              Write your future, rewrite your past
            </p>
          </div>
        </div>
      </motion.div>

      <Tabs defaultValue="scripts" className="w-full">
        <TabsList
          className="rounded-full bg-sky-50 p-1 mb-6"
          data-ocid="scripts.tab"
        >
          <TabsTrigger
            value="scripts"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-soft"
          >
            My Scripts
          </TabsTrigger>
          <TabsTrigger
            value="doctor"
            className="rounded-full data-[state=active]:bg-white data-[state=active]:shadow-soft"
          >
            Script Doctor
          </TabsTrigger>
        </TabsList>

        {/* Scripts Tab */}
        <TabsContent value="scripts" className="mt-0 flex flex-col gap-6">
          <div className="aura-card p-6">
            <h2 className="font-bold text-foreground mb-4">
              Write a New Script
            </h2>
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                    Script Type
                  </p>
                  <Select
                    value={scriptType}
                    onValueChange={(v: any) => setScriptType(v)}
                  >
                    <SelectTrigger
                      data-ocid="scripts.select"
                      className="rounded-xl"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="future_self">
                        Letter from Future Self
                      </SelectItem>
                      <SelectItem value="ideal_day">
                        Ideal Day Script
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label
                    htmlFor="scripts-title"
                    className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1 block"
                  >
                    Title
                  </label>
                  <Input
                    id="scripts-title"
                    data-ocid="scripts.input"
                    placeholder="My script title..."
                    value={scriptTitle}
                    onChange={(e) => setScriptTitle(e.target.value)}
                    className="rounded-xl"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                  Your Script
                </p>
                <Textarea
                  data-ocid="scripts.textarea"
                  placeholder={
                    scriptType === "future_self"
                      ? "Dear [Your Name],\n\nBy the time you read this, everything has changed for the better..."
                      : "I wake up at 6 AM feeling energized and at peace. My morning begins with..."
                  }
                  value={scriptContent}
                  onChange={(e) => setScriptContent(e.target.value)}
                  className="rounded-xl resize-none min-h-[180px]"
                />
              </div>

              <Button
                data-ocid="scripts.submit_button"
                onClick={handleSaveScript}
                className="btn-pill bg-foreground text-white hover:bg-foreground/90"
              >
                Save Script
              </Button>
            </div>
          </div>

          {/* Saved Scripts */}
          <div>
            <h3 className="font-bold text-foreground mb-3">Saved Scripts</h3>
            {scripts.length === 0 ? (
              <div
                data-ocid="scripts.empty_state"
                className="aura-card p-8 text-center"
              >
                <Scroll className="w-10 h-10 text-sky-200 mx-auto mb-3" />
                <p className="font-semibold text-foreground mb-1">
                  No scripts yet
                </p>
                <p className="text-muted-foreground text-sm">
                  Write your first script above
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {scripts.map((s, i) => (
                  <motion.div
                    key={s.id}
                    data-ocid={`scripts.item.${i + 1}`}
                    className="aura-card p-5"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i }}
                  >
                    <button
                      type="button"
                      className="w-full flex items-start justify-between gap-3"
                      onClick={() =>
                        setExpandedScript(expandedScript === s.id ? null : s.id)
                      }
                    >
                      <div className="flex items-center gap-3 text-left">
                        <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center shrink-0">
                          <Scroll className="w-4 h-4 text-sky-500" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground text-sm">
                            {s.title}
                          </p>
                          <p className="text-muted-foreground text-xs">
                            {s.type === "future_self"
                              ? "Future Self Letter"
                              : "Ideal Day"}{" "}
                            · {formatDate(s.date)}
                          </p>
                        </div>
                      </div>
                      {expandedScript === s.id ? (
                        <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                      )}
                    </button>
                    {expandedScript === s.id && (
                      <motion.div
                        className="mt-4 p-4 bg-sky-50 rounded-xl"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                          {s.content}
                        </p>
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Script Doctor Tab */}
        <TabsContent value="doctor" className="mt-0 flex flex-col gap-6">
          <div className="aura-card p-6 gradient-blue">
            <div className="flex items-center gap-2 mb-2">
              <Stethoscope className="w-5 h-5 text-sky-600" />
              <h2 className="font-bold text-sky-700">Zero-Hour Revision</h2>
            </div>
            <p className="text-sky-600 text-sm">
              Rewrite a bad scene from today into its perfect version. Read the
              revised script aloud before sleep.
            </p>
          </div>

          <div className="aura-card p-6 flex flex-col gap-4">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">
                The Bad Scene (what happened)
              </p>
              <Textarea
                data-ocid="scripts.textarea"
                placeholder="e.g., I got anxious during my presentation and felt like a failure..."
                value={badScene}
                onChange={(e) => setBadScene(e.target.value)}
                className="rounded-xl resize-none min-h-[90px]"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">
                The Good Scene (how it should have gone)
              </p>
              <Textarea
                data-ocid="scripts.textarea"
                placeholder="e.g., I spoke with confidence and clarity. The audience was engaged and inspired..."
                value={goodScene}
                onChange={(e) => setGoodScene(e.target.value)}
                className="rounded-xl resize-none min-h-[90px]"
              />
            </div>

            <Button
              data-ocid="scripts.submit_button"
              onClick={handleScriptDoctor}
              disabled={addDoctorEntry.isPending}
              className="btn-pill bg-foreground text-white hover:bg-foreground/90 gap-2"
            >
              <Stethoscope className="w-4 h-4" />
              {addDoctorEntry.isPending ? "Rewriting..." : "Rewrite the Scene"}
            </Button>
          </div>

          {/* Past Revisions */}
          <div>
            <h3 className="font-bold text-foreground mb-3">Past Revisions</h3>
            {doctorEntries.length === 0 ? (
              <div
                data-ocid="scripts.empty_state"
                className="aura-card p-8 text-center"
              >
                <Stethoscope className="w-10 h-10 text-sky-200 mx-auto mb-3" />
                <p className="font-semibold text-foreground mb-1">
                  No revisions yet
                </p>
                <p className="text-muted-foreground text-sm">
                  Rewrite your first scene above
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {[...doctorEntries]
                  .sort((a, b) => Number(b.date) - Number(a.date))
                  .map((entry, i) => (
                    <motion.div
                      key={entry.id.toString()}
                      data-ocid={`scripts.item.${i + 1}`}
                      className="aura-card p-5"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 * i }}
                    >
                      <button
                        type="button"
                        className="w-full flex items-center justify-between"
                        onClick={() =>
                          setExpandedDoctor(
                            expandedDoctor === entry.id.toString()
                              ? null
                              : entry.id.toString(),
                          )
                        }
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center">
                            <Stethoscope className="w-4 h-4 text-sky-500" />
                          </div>
                          <span className="text-sm font-semibold text-foreground">
                            Revision — {formatBigDate(entry.date)}
                          </span>
                        </div>
                        {expandedDoctor === entry.id.toString() ? (
                          <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </button>
                      {expandedDoctor === entry.id.toString() && (
                        <motion.div
                          className="mt-4 flex flex-col gap-3"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          <div className="p-3 bg-red-50 rounded-xl">
                            <p className="text-xs font-semibold text-red-400 mb-1">
                              Old Scene
                            </p>
                            <p className="text-sm text-foreground">
                              {entry.badScene}
                            </p>
                          </div>
                          <div className="p-3 bg-green-50 rounded-xl">
                            <p className="text-xs font-semibold text-green-500 mb-1">
                              Good Scene
                            </p>
                            <p className="text-sm text-foreground">
                              {entry.goodScene}
                            </p>
                          </div>
                          <div className="p-4 bg-sky-50 rounded-xl">
                            <p className="text-xs font-semibold text-sky-500 mb-2">
                              ✨ Revised Script
                            </p>
                            <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                              {entry.revisedScript}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
