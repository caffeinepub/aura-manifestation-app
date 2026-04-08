import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDown, ChevronUp, Heart, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddGratitudeEntry,
  useGetGratitudeEntries,
} from "../hooks/useQueries";

export default function GratitudePage() {
  const { data: entries = [] } = useGetGratitudeEntries();
  const addEntry = useAddGratitudeEntry();

  const [items, setItems] = useState(["", "", ""]);
  const [reflection, setReflection] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const handleSubmit = async () => {
    const validItems = items.filter((i) => i.trim());
    if (validItems.length === 0) {
      toast.error("Add at least one gratitude item");
      return;
    }
    try {
      await addEntry.mutateAsync({
        items: validItems,
        reflection: reflection.trim(),
      });
      setItems(["", "", ""]);
      setReflection("");
      toast.success("✨ Gratitude logged! The universe is listening.");
    } catch {
      toast.error("Failed to save gratitude entry");
    }
  };

  const sortedEntries = [...entries].sort(
    (a, b) => Number(b.date) - Number(a.date),
  );

  const formatDate = (ts: bigint) => {
    return new Date(Number(ts)).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  };

  const gratitudePlaceholders = [
    "I am grateful for...",
    "I appreciate...",
    "Today I noticed...",
  ];

  return (
    <div className="flex flex-col gap-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-2xl gradient-peach flex items-center justify-center">
            <Heart className="w-5 h-5 text-peach-400" fill="currentColor" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">
              Gratitude Log
            </h1>
            <p className="text-muted-foreground text-sm">
              What you appreciate, appreciates
            </p>
          </div>
        </div>
      </motion.div>

      {/* New Entry Form */}
      <motion.div
        className="aura-card p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <h2 className="font-bold text-foreground mb-1">Today’s Gratitude</h2>
        <p className="text-muted-foreground text-sm mb-5">
          Name 3 things you’re grateful for right now
        </p>

        <div className="flex flex-col gap-3 mb-5">
          {items.map((item, i) => (
            <div
              key={gratitudePlaceholders[i]}
              className="flex items-center gap-3"
            >
              <div className="w-7 h-7 rounded-full bg-peach-100 flex items-center justify-center text-peach-400 text-sm font-bold shrink-0">
                {i + 1}
              </div>
              <Input
                data-ocid="gratitude.input"
                placeholder={gratitudePlaceholders[i]}
                value={item}
                onChange={(e) => {
                  const updated = [...items];
                  updated[i] = e.target.value;
                  setItems(updated);
                }}
                className="rounded-xl"
              />
            </div>
          ))}
        </div>

        <div className="mb-5">
          <label
            htmlFor="gratitude-reflection"
            className="text-sm font-semibold text-foreground mb-2 block"
          >
            Evening Reflection
            <span className="text-muted-foreground font-normal ml-1">
              (optional)
            </span>
          </label>
          <Textarea
            id="gratitude-reflection"
            data-ocid="gratitude.textarea"
            placeholder="What moment today aligned with your manifestation? What did you notice?"
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            className="rounded-xl resize-none min-h-[100px]"
          />
        </div>

        <Button
          data-ocid="gratitude.submit_button"
          onClick={handleSubmit}
          disabled={addEntry.isPending}
          className="btn-pill w-full bg-foreground text-white hover:bg-foreground/90 gap-2"
        >
          <Heart className="w-4 h-4" />
          {addEntry.isPending ? "Saving..." : "Log Gratitude"}
        </Button>
      </motion.div>

      {/* Past Entries */}
      <div>
        <h2 className="font-bold text-foreground text-base mb-4">
          Past Entries
        </h2>
        {sortedEntries.length === 0 ? (
          <div
            data-ocid="gratitude.empty_state"
            className="aura-card p-8 text-center"
          >
            <Heart className="w-10 h-10 text-peach-200 mx-auto mb-3" />
            <p className="font-semibold text-foreground mb-1">No entries yet</p>
            <p className="text-muted-foreground text-sm">
              Start logging your gratitude above
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {sortedEntries.map((entry, i) => (
              <motion.div
                key={entry.id.toString()}
                data-ocid={`gratitude.item.${i + 1}`}
                className="aura-card p-5"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
              >
                <button
                  type="button"
                  className="w-full flex items-center justify-between"
                  onClick={() =>
                    setExpanded(
                      expanded === entry.id.toString()
                        ? null
                        : entry.id.toString(),
                    )
                  }
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-peach-100 flex items-center justify-center">
                      <Heart
                        className="w-4 h-4 text-peach-400"
                        fill="currentColor"
                      />
                    </div>
                    <span className="font-semibold text-foreground text-sm">
                      {formatDate(entry.date)}
                    </span>
                  </div>
                  {expanded === entry.id.toString() ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>

                {expanded === entry.id.toString() && (
                  <motion.div
                    className="mt-4 flex flex-col gap-2"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                  >
                    {entry.gratitudeItems.map((item, j) => (
                      <div
                        key={`${entry.id.toString()}-item-${item.slice(0, 10)}`}
                        className="flex items-center gap-2"
                      >
                        <span className="text-peach-400 text-sm">{j + 1}.</span>
                        <span className="text-foreground text-sm">{item}</span>
                      </div>
                    ))}
                    {entry.reflection && (
                      <div className="mt-3 p-3 bg-peach-100/50 rounded-xl">
                        <p className="text-xs font-semibold text-peach-400 mb-1">
                          Evening Reflection
                        </p>
                        <p className="text-sm text-foreground">
                          {entry.reflection}
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
