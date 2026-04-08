import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useSaveUserProfile } from "../hooks/useQueries";

export default function ProfileSetupModal() {
  const [displayName, setDisplayName] = useState("");
  const saveProfile = useSaveUserProfile();

  const handleSave = async () => {
    if (!displayName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    try {
      await saveProfile.mutateAsync({
        displayName: displayName.trim(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        creationDate: BigInt(Date.now()),
      });
      toast.success("Welcome to Aura! ✨");
    } catch {
      toast.error("Failed to save profile");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
      <motion.div
        data-ocid="profile_setup.modal"
        className="aura-card w-full max-w-sm mx-4 p-8"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-full gradient-mint flex items-center justify-center text-2xl mx-auto mb-4">
            ✨
          </div>
          <h2 className="text-xl font-bold text-foreground">
            Welcome to Aura!
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Let’s personalize your experience
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="displayName" className="text-sm font-semibold">
              Your Name
            </Label>
            <Input
              id="displayName"
              data-ocid="profile_setup.input"
              placeholder="e.g., Priya"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="rounded-xl"
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              autoFocus
            />
          </div>

          <Button
            data-ocid="profile_setup.submit_button"
            onClick={handleSave}
            disabled={saveProfile.isPending}
            className="btn-pill w-full py-5 bg-foreground text-white hover:bg-foreground/90 mt-2"
          >
            {saveProfile.isPending ? "Setting up..." : "Start Manifesting ✨"}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
