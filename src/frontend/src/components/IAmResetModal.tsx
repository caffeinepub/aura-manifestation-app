import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAddIAmReset } from "../hooks/useQueries";

interface IAmResetModalProps {
  open: boolean;
  onClose: () => void;
}

export default function IAmResetModal({ open, onClose }: IAmResetModalProps) {
  const [phase, setPhase] = useState<"timer" | "input">("timer");
  const [timeLeft, setTimeLeft] = useState(60);
  const [oldFeeling, setOldFeeling] = useState("");
  const [newIdentity, setNewIdentity] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const addReset = useAddIAmReset();

  useEffect(() => {
    if (open) {
      setPhase("timer");
      setTimeLeft(60);
      setOldFeeling("");
      setNewIdentity("");
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
  }, [open]);

  useEffect(() => {
    if (!open || phase !== "timer") return;
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          setPhase("input");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [open, phase]);

  const handleSave = async () => {
    if (!oldFeeling.trim() || !newIdentity.trim()) {
      toast.error("Please fill in both fields");
      return;
    }
    try {
      await addReset.mutateAsync({
        oldFeeling: oldFeeling.trim(),
        newIdentity: newIdentity.trim(),
      });
      toast.success("Reset logged. You are the I AM.");
      onClose();
    } catch {
      toast.error("Failed to save reset");
    }
  };

  const handleSkipTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setPhase("input");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-ocid="reset.modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <button
            type="button"
            data-ocid="reset.close_button"
            onClick={onClose}
            className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          {phase === "timer" && (
            <motion.div
              className="flex flex-col items-center gap-8 text-white"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="text-center">
                <p className="text-white/50 text-sm font-medium tracking-widest uppercase mb-2">
                  I AM RESET
                </p>
                <h2 className="text-2xl font-light">Be still. Breathe.</h2>
              </div>

              {/* Pulsing circle */}
              <div className="relative flex items-center justify-center w-48 h-48">
                <div
                  className="absolute inset-0 rounded-full border border-white/20 pulse-ring"
                  style={{ animationDelay: "0s" }}
                />
                <div
                  className="absolute rounded-full border border-white/10 pulse-ring"
                  style={{
                    width: "110%",
                    height: "110%",
                    animationDelay: "0.5s",
                  }}
                />
                <div className="relative z-10 flex flex-col items-center">
                  <span className="text-6xl font-light tabular-nums">
                    {timeLeft}
                  </span>
                  <span className="text-white/40 text-sm mt-1">seconds</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSkipTimer}
                className="text-white/30 hover:text-white/60 text-sm transition-colors"
              >
                Skip →
              </button>
            </motion.div>
          )}

          {phase === "input" && (
            <motion.div
              className="flex flex-col gap-8 text-white w-full max-w-md px-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="text-center">
                <p className="text-white/50 text-sm font-medium tracking-widest uppercase mb-2">
                  I AM RESET
                </p>
                <h2 className="text-2xl font-light">Rewrite your identity</h2>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="old-feeling"
                  className="text-white/60 text-sm font-medium"
                >
                  I am not identifying with:
                </label>
                <input
                  id="old-feeling"
                  data-ocid="reset.input"
                  type="text"
                  value={oldFeeling}
                  onChange={(e) => setOldFeeling(e.target.value)}
                  placeholder="e.g., anxiety, lack, fear..."
                  className="w-full bg-transparent border-b border-white/30 pb-2 text-white placeholder:text-white/20 focus:outline-none focus:border-white/60 transition-colors text-lg"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="new-identity"
                  className="text-white/60 text-sm font-medium"
                >
                  I AM:
                </label>
                <input
                  id="new-identity"
                  data-ocid="reset.input"
                  type="text"
                  value={newIdentity}
                  onChange={(e) => setNewIdentity(e.target.value)}
                  placeholder="e.g., abundant, whole, magnetic..."
                  className="w-full bg-transparent border-b border-white/30 pb-2 text-white placeholder:text-white/20 focus:outline-none focus:border-white/60 transition-colors text-lg"
                  onKeyDown={(e) => e.key === "Enter" && handleSave()}
                />
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  data-ocid="reset.save_button"
                  onClick={handleSave}
                  disabled={addReset.isPending}
                  className="flex-1 py-3 rounded-full bg-white text-black font-semibold hover:bg-white/90 transition-colors disabled:opacity-50"
                >
                  {addReset.isPending ? "Saving..." : "Lock it in"}
                </button>
                <button
                  type="button"
                  data-ocid="reset.cancel_button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-full border border-white/20 text-white/60 hover:text-white hover:border-white/40 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
