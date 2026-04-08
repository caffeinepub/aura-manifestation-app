import { Toaster } from "@/components/ui/sonner";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useEffect, useState } from "react";
import BubbleBackground from "./components/BubbleBackground";
import IAmResetModal from "./components/IAmResetModal";
import LoginPage from "./components/LoginPage";
import Navigation from "./components/Navigation";
import ProfileSetupModal from "./components/ProfileSetupModal";
import PwaInstallBanner from "./components/PwaInstallBanner";
import { updateStreak, useGetCallerUserProfile } from "./hooks/useQueries";
import DashboardPage from "./pages/DashboardPage";
import GoalsPage from "./pages/GoalsPage";
import GratitudePage from "./pages/GratitudePage";
import JournalPage from "./pages/JournalPage";
import MethodsPage from "./pages/MethodsPage";
import ProgressPage from "./pages/ProgressPage";
import ScriptsPage from "./pages/ScriptsPage";
import SettingsPage from "./pages/SettingsPage";
import VisionBoardPage from "./pages/VisionBoardPage";

export type PageRoute =
  | "dashboard"
  | "journal"
  | "vision-board"
  | "methods"
  | "gratitude"
  | "scripts"
  | "progress"
  | "settings"
  | "goals";

function getInitialRoute(): PageRoute {
  const hash = window.location.hash.replace("#/", "");
  const validRoutes: PageRoute[] = [
    "dashboard",
    "journal",
    "vision-board",
    "methods",
    "gratitude",
    "scripts",
    "progress",
    "settings",
    "goals",
  ];
  return validRoutes.includes(hash as PageRoute)
    ? (hash as PageRoute)
    : "dashboard";
}

// ─── Bottom nav items ────────────────────────────────────────────────────────

const BOTTOM_NAV: {
  label: string;
  route: PageRoute;
  icon: React.ReactNode;
}[] = [
  {
    label: "Dashboard",
    route: "dashboard",
    icon: (
      <svg
        aria-hidden="true"
        width="22"
        height="22"
        viewBox="0 0 22 22"
        fill="none"
      >
        <rect
          x="2"
          y="11"
          width="8"
          height="9"
          rx="2"
          fill="currentColor"
          opacity="0.9"
        />
        <rect
          x="12"
          y="6"
          width="8"
          height="14"
          rx="2"
          fill="currentColor"
          opacity="0.7"
        />
        <path
          d="M2 9L11 3l9 6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    ),
  },
  {
    label: "Journal",
    route: "journal",
    icon: (
      <svg
        aria-hidden="true"
        width="22"
        height="22"
        viewBox="0 0 22 22"
        fill="none"
      >
        <rect
          x="4"
          y="2"
          width="14"
          height="18"
          rx="3"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="none"
        />
        <path
          d="M8 7h6M8 11h6M8 15h4"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path d="M16 6l2-2 2 2-2 2-2-2z" fill="currentColor" opacity="0.6" />
      </svg>
    ),
  },
  {
    label: "Vision Board",
    route: "vision-board",
    icon: (
      <svg
        aria-hidden="true"
        width="22"
        height="22"
        viewBox="0 0 22 22"
        fill="none"
      >
        <rect
          x="2"
          y="2"
          width="9"
          height="9"
          rx="2.5"
          fill="currentColor"
          opacity="0.8"
        />
        <rect
          x="13"
          y="2"
          width="7"
          height="7"
          rx="2"
          fill="currentColor"
          opacity="0.5"
        />
        <rect
          x="2"
          y="13"
          width="7"
          height="7"
          rx="2"
          fill="currentColor"
          opacity="0.5"
        />
        <rect
          x="11"
          y="11"
          width="9"
          height="9"
          rx="2.5"
          fill="currentColor"
          opacity="0.8"
        />
      </svg>
    ),
  },
  {
    label: "Profile",
    route: "settings",
    icon: (
      <svg
        aria-hidden="true"
        width="22"
        height="22"
        viewBox="0 0 22 22"
        fill="none"
      >
        <circle
          cx="11"
          cy="7"
          r="4"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="none"
        />
        <path
          d="M3 20c0-4 3.6-7 8-7s8 3 8 7"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    ),
  },
];

// ─── Bottom nav bar ──────────────────────────────────────────────────────────

interface BottomNavProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

function BottomNav({ currentRoute, onNavigate }: BottomNavProps) {
  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 neu-bottom-nav"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="max-w-[1200px] mx-auto flex items-center justify-around h-[72px] px-2">
        {BOTTOM_NAV.map((item) => {
          const isActive = currentRoute === item.route;
          return (
            <button
              key={item.route}
              type="button"
              data-ocid={`bottomnav.${item.route}`}
              onClick={() => onNavigate(item.route)}
              className="flex flex-col items-center justify-center gap-1 flex-1 h-full transition-all"
              style={{
                color: isActive
                  ? "var(--neu-active)"
                  : "var(--neu-text-secondary)",
              }}
            >
              {/* Active glow pill behind icon */}
              <div
                className="relative flex items-center justify-center w-12 h-8 rounded-full"
                style={{
                  background: isActive
                    ? "radial-gradient(ellipse at center, rgba(126,182,232,0.22) 0%, transparent 70%)"
                    : "transparent",
                  boxShadow: isActive
                    ? "inset 2px 2px 5px rgba(163,177,198,0.4), inset -2px -2px 5px rgba(255,255,255,0.7)"
                    : "none",
                  transition: "all 0.2s ease",
                }}
              >
                {item.icon}
              </div>
              <span
                className="font-semibold"
                style={{
                  fontSize: 11,
                  fontFamily: "Nunito, system-ui, sans-serif",
                }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────

function AppContent() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const {
    data: profile,
    isLoading: profileLoading,
    isFetched,
  } = useGetCallerUserProfile();
  const [showIAmReset, setShowIAmReset] = useState(false);
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(getInitialRoute);

  useEffect(() => {
    if (isAuthenticated) updateStreak();
  }, [isAuthenticated]);

  const navigate = (route: PageRoute) => {
    setCurrentRoute(route);
    window.location.hash = `/${route}`;
  };

  useEffect(() => {
    const handleHashChange = () => setCurrentRoute(getInitialRoute());
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  if (!isAuthenticated) return <LoginPage />;

  const showProfileSetup =
    isAuthenticated && !profileLoading && isFetched && profile === null;

  const renderPage = () => {
    switch (currentRoute) {
      case "journal":
        return <JournalPage />;
      case "vision-board":
        return <VisionBoardPage />;
      case "methods":
        return <MethodsPage />;
      case "gratitude":
        return <GratitudePage />;
      case "scripts":
        return <ScriptsPage />;
      case "progress":
        return <ProgressPage />;
      case "settings":
        return <SettingsPage />;
      case "goals":
        return <GoalsPage onNavigate={navigate} />;
      default:
        return <DashboardPage onNavigate={navigate} />;
    }
  };

  return (
    <div
      className="relative min-h-screen font-nunito"
      style={{ background: "var(--neu-bg)" }}
    >
      <BubbleBackground />
      <div className="relative z-10">
        <Navigation
          currentRoute={currentRoute}
          onNavigate={navigate}
          onResetClick={() => setShowIAmReset(true)}
        />
        {/* Main content — top padding accounts for fixed topbar, bottom for bottom nav */}
        <main
          className="max-w-[1200px] mx-auto px-0"
          style={{ paddingTop: "4rem", paddingBottom: "88px" }}
        >
          {renderPage()}
        </main>

        {showProfileSetup && <ProfileSetupModal />}
        <IAmResetModal
          open={showIAmReset}
          onClose={() => setShowIAmReset(false)}
        />

        {/* Goals quick-access button */}
        <button
          type="button"
          data-ocid="goals.open_modal_button"
          onClick={() => navigate("goals")}
          className="fixed z-40 flex items-center justify-center rounded-full text-white"
          style={{
            bottom: 88,
            right: 20,
            width: 48,
            height: 48,
            background: "linear-gradient(135deg, #4CAF50, #66BB6A)",
            boxShadow:
              "6px 6px 12px rgba(163,177,198,0.6), -6px -6px 12px rgba(255,255,255,0.8)",
          }}
          title="My Goals & Plan"
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
          >
            <circle
              cx="10"
              cy="10"
              r="7"
              stroke="white"
              strokeWidth="1.6"
              fill="none"
            />
            <circle cx="10" cy="10" r="3.5" fill="white" opacity="0.8" />
            <path
              d="M10 3V1M10 19v-2M3 10H1M19 10h-2"
              stroke="white"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* I AM Reset button */}
        <button
          type="button"
          data-ocid="reset.open_modal_button"
          onClick={() => setShowIAmReset(true)}
          className="fixed z-40 flex items-center justify-center rounded-full text-white font-bold text-xl"
          style={{
            bottom: 88,
            right: 78,
            width: 48,
            height: 48,
            background: "linear-gradient(135deg, #9B8FE8, #7EB6E8)",
            boxShadow:
              "6px 6px 12px rgba(163,177,198,0.6), -6px -6px 12px rgba(255,255,255,0.8)",
          }}
          title="I AM Quick Reset"
        >
          ⚡
        </button>
      </div>

      <BottomNav currentRoute={currentRoute} onNavigate={navigate} />
      <PwaInstallBanner />
      <Toaster position="top-right" />
    </div>
  );
}

export default function App() {
  return <AppContent />;
}
