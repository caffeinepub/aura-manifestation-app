import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { motion } from "motion/react";

export default function LoginPage() {
  const { login } = useInternetIdentity();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <motion.div
        className="relative z-10 flex flex-col items-center text-center max-w-md px-8"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        {/* Logo */}
        <div className="float-anim mb-8">
          <div
            className="w-28 h-28 rounded-full flex items-center justify-center shadow-lg"
            style={{
              background:
                "linear-gradient(135deg, #bfefe0 0%, #a8e6d3 50%, #b5cdff 100%)",
              boxShadow: "0 12px 40px rgba(168, 230, 211, 0.45)",
            }}
          >
            <span style={{ fontSize: "3rem", lineHeight: 1 }}>✨</span>
          </div>
        </div>

        {/* App name */}
        <h1 className="text-5xl font-extrabold mb-3 tracking-tight">
          <span className="text-gradient-mint">Aura</span>
        </h1>

        <p className="text-foreground text-lg mb-2 font-semibold">
          Your reality is being rendered.
        </p>
        <p className="text-muted-foreground text-sm mb-10 leading-relaxed">
          A daily manifestation practice — write, visualize, and become. Track
          your affirmations, streaks, and growth.
        </p>

        <Button
          data-ocid="login.primary_button"
          onClick={login}
          className="btn-pill px-10 py-5 text-base w-full max-w-xs shadow-lg font-bold"
          style={{
            background: "linear-gradient(135deg, #2d9b7a 0%, #1e7a60 100%)",
            color: "#fff",
          }}
        >
          Begin Your Journey
        </Button>

        <p className="text-muted-foreground text-xs mt-6 opacity-70">
          Secure login with Internet Identity
        </p>
      </motion.div>
    </div>
  );
}
