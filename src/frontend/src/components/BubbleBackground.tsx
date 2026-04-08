export default function BubbleBackground() {
  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none z-0"
      aria-hidden="true"
    >
      {/* Top-right glass circle */}
      <div
        className="absolute rounded-full"
        style={{
          width: 220,
          height: 220,
          top: -40,
          right: -40,
          background: "rgba(126, 182, 232, 0.08)",
          backdropFilter: "blur(30px)",
          WebkitBackdropFilter: "blur(30px)",
          border: "1px solid rgba(255,255,255,0.4)",
        }}
      />
      {/* Middle-left frosted rectangle */}
      <div
        className="absolute"
        style={{
          width: 160,
          height: 160,
          top: "38%",
          left: -30,
          borderRadius: 40,
          background: "rgba(255, 255, 255, 0.12)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.3)",
        }}
      />
      {/* Bottom-right lavender circle */}
      <div
        className="absolute rounded-full"
        style={{
          width: 190,
          height: 190,
          bottom: 80,
          right: -50,
          background: "rgba(180, 140, 220, 0.06)",
          backdropFilter: "blur(25px)",
          WebkitBackdropFilter: "blur(25px)",
          border: "1px solid rgba(255,255,255,0.35)",
        }}
      />
      {/* Bottom-left small accent */}
      <div
        className="absolute rounded-full"
        style={{
          width: 120,
          height: 120,
          bottom: 160,
          left: "25%",
          background: "rgba(126, 182, 232, 0.05)",
          backdropFilter: "blur(15px)",
          WebkitBackdropFilter: "blur(15px)",
          border: "1px solid rgba(255,255,255,0.25)",
        }}
      />
    </div>
  );
}
