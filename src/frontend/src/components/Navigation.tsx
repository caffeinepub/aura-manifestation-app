import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, User } from "lucide-react";
import { useEffect, useState } from "react";
import type { PageRoute } from "../App";
import { useGetCallerUserProfile } from "../hooks/useQueries";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isInStandaloneMode() {
  return (
    (window.navigator as unknown as { standalone?: boolean }).standalone ===
      true || window.matchMedia("(display-mode: standalone)").matches
  );
}

interface NavigationProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onResetClick: () => void;
}

export default function Navigation({
  currentRoute: _currentRoute,
  onNavigate,
  onResetClick: _onResetClick,
}: NavigationProps) {
  const { clear, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: profile } = useGetCallerUserProfile();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showInstall, setShowInstall] = useState(false);
  const [isPwaInstalled, setIsPwaInstalled] = useState(false);

  useEffect(() => {
    setIsPwaInstalled(
      localStorage.getItem("pwa-installed") === "true" || isInStandaloneMode(),
    );
    if (isInStandaloneMode()) return;
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowInstall(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowInstall(false);
      setIsPwaInstalled(true);
      localStorage.setItem("pwa-installed", "true");
    }
    setDeferredPrompt(null);
  };

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const displayName = profile?.displayName || "Aura";
  const initials = displayName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50"
      style={{ background: "var(--neu-bg)" }}
    >
      {/* Top App Bar */}
      <div
        className="neu-topbar px-4 sm:px-6"
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <div className="max-w-[1200px] mx-auto flex items-center justify-between h-16">
          {/* Logo — LEFT */}
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="flex items-center gap-2.5 flex-shrink-0"
            data-ocid="nav.link"
          >
            {/* Swirl SVG logo */}
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
              style={{
                background: "var(--neu-card)",
                boxShadow:
                  "4px 4px 8px rgba(163,177,198,0.6), -4px -4px 8px rgba(255,255,255,0.8)",
              }}
            >
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient
                    id="swirlGrad"
                    x1="0"
                    y1="0"
                    x2="22"
                    y2="22"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#7EB6E8" />
                    <stop offset="50%" stopColor="#9B8FE8" />
                    <stop offset="100%" stopColor="#C87BCE" />
                  </linearGradient>
                </defs>
                <path
                  d="M11 11c0 0 4-3 4-6a4 4 0 0 0-8 0c0 3 4 6 4 6z"
                  fill="url(#swirlGrad)"
                  opacity="0.9"
                />
                <path
                  d="M11 11c0 0-4 3-4 6a4 4 0 0 0 8 0c0-3-4-6-4-6z"
                  fill="url(#swirlGrad)"
                  opacity="0.7"
                />
                <path
                  d="M11 11c0 0 3 4 6 4a4 4 0 0 0 0-8c-3 0-6 4-6 4z"
                  fill="url(#swirlGrad)"
                  opacity="0.6"
                />
                <circle cx="11" cy="11" r="2" fill="url(#swirlGrad)" />
              </svg>
            </div>
            <span
              className="font-extrabold text-xl"
              style={{
                background:
                  "linear-gradient(135deg, #7EB6E8 0%, #9B8FE8 50%, #C87BCE 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Aura
            </span>
          </button>

          {/* RIGHT — PWA badge + bell + avatar */}
          <div className="flex items-center gap-3">
            {/* PWA Installed badge */}
            {isPwaInstalled && (
              <div
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white flex-shrink-0"
                style={{
                  background: "#4CAF50",
                  boxShadow:
                    "3px 3px 6px rgba(163,177,198,0.5), -2px -2px 5px rgba(255,255,255,0.7)",
                }}
              >
                <svg
                  aria-hidden="true"
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                >
                  <circle cx="6" cy="6" r="6" fill="rgba(255,255,255,0.3)" />
                  <path
                    d="M3 6l2 2 4-4"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                PWA Installed
              </div>
            )}

            {/* Install button — when not yet installed */}
            {showInstall && !isPwaInstalled && (
              <button
                type="button"
                onClick={handleInstall}
                data-ocid="nav.install_button"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white"
                style={{
                  background: "linear-gradient(135deg, #7EB6E8, #5A9FD4)",
                  boxShadow:
                    "3px 3px 6px rgba(163,177,198,0.5), -2px -2px 5px rgba(255,255,255,0.7)",
                }}
              >
                Install App
              </button>
            )}

            {/* Bell button */}
            <button
              type="button"
              aria-label="Notifications"
              className="w-10 h-10 rounded-full flex items-center justify-center transition-all"
              style={{
                background: "var(--neu-card)",
                boxShadow:
                  "4px 4px 8px rgba(163,177,198,0.6), -4px -4px 8px rgba(255,255,255,0.8)",
              }}
              onMouseDown={(e) => {
                (e.currentTarget as HTMLButtonElement).style.boxShadow =
                  "inset 3px 3px 6px rgba(163,177,198,0.6), inset -3px -3px 6px rgba(255,255,255,0.8)";
              }}
              onMouseUp={(e) => {
                (e.currentTarget as HTMLButtonElement).style.boxShadow =
                  "4px 4px 8px rgba(163,177,198,0.6), -4px -4px 8px rgba(255,255,255,0.8)";
              }}
              data-ocid="nav.button"
            >
              <svg
                aria-hidden="true"
                width="18"
                height="20"
                viewBox="0 0 18 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient
                    id="bellGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="20"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#9B8FE8" />
                    <stop offset="100%" stopColor="#7EB6E8" />
                  </linearGradient>
                </defs>
                {/* Bell body — rounded top */}
                <path
                  d="M9 1C9 1 4 3 4 9v4l-1.5 2h13L14 13V9C14 3 9 1 9 1z"
                  fill="url(#bellGrad)"
                  stroke="rgba(155,143,232,0.3)"
                  strokeWidth="0.5"
                />
                {/* Bell clapper */}
                <ellipse cx="9" cy="18.5" rx="1.8" ry="1.2" fill="#718096" />
                {/* Highlight */}
                <path
                  d="M6.5 4.5C6.5 4.5 5.5 6 5.5 8"
                  stroke="rgba(255,255,255,0.5)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            {/* Avatar dropdown */}
            {identity && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 px-1 py-1 rounded-full transition-all"
                    style={{ background: "transparent" }}
                    data-ocid="nav.button"
                  >
                    <Avatar
                      className="w-9 h-9"
                      style={{
                        boxShadow:
                          "4px 4px 8px rgba(163,177,198,0.6), -4px -4px 8px rgba(255,255,255,0.8)",
                      }}
                    >
                      <AvatarFallback
                        className="text-xs font-bold text-white"
                        style={{
                          background:
                            "linear-gradient(135deg, #7EB6E8, #9B8FE8)",
                        }}
                      >
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem
                    className="gap-2"
                    onClick={() => onNavigate("settings")}
                  >
                    <User className="w-4 h-4" />
                    Profile
                  </DropdownMenuItem>
                  {showInstall && (
                    <DropdownMenuItem className="gap-2" onClick={handleInstall}>
                      Install App
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    className="gap-2 text-destructive"
                    onClick={handleLogout}
                    data-ocid="nav.button"
                  >
                    <LogOut className="w-4 h-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
