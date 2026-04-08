import { Download, Share, X } from "lucide-react";
import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isIos() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent);
}

function isInStandaloneMode() {
  return (
    (window.navigator as unknown as { standalone?: boolean }).standalone ===
      true || window.matchMedia("(display-mode: standalone)").matches
  );
}

export default function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showChromeBanner, setShowChromeBanner] = useState(false);
  const [showIosBanner, setShowIosBanner] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Only hide if already in standalone mode (truly installed)
    if (isInStandaloneMode()) return;

    // iOS fallback — show unless dismissed this session
    if (isIos()) {
      const wasDismissed = sessionStorage.getItem("ios-banner-dismissed");
      if (!wasDismissed) setShowIosBanner(true);
      return;
    }

    // Chrome/Android prompt
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowChromeBanner(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowChromeBanner(false);
    }
    setDeferredPrompt(null);
  };

  const dismissChrome = () => {
    setShowChromeBanner(false);
    setDismissed(true);
  };

  const dismissIos = () => {
    sessionStorage.setItem("ios-banner-dismissed", "true");
    setShowIosBanner(false);
  };

  if (dismissed) return null;

  if (showChromeBanner) {
    return (
      <div
        style={{
          position: "fixed",
          bottom: "100px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 9998,
          whiteSpace: "nowrap",
        }}
      >
        <div className="flex items-center gap-2 bg-white rounded-2xl shadow-2xl border border-border px-4 py-3">
          <div className="w-9 h-9 rounded-full gradient-mint flex items-center justify-center text-base flex-shrink-0">
            ✨
          </div>
          <div className="flex flex-col leading-tight mr-2">
            <span className="text-sm font-bold text-foreground">
              Install Aura
            </span>
            <span className="text-xs text-muted-foreground">
              Add to your home screen
            </span>
          </div>
          <button
            type="button"
            onClick={handleInstall}
            data-ocid="pwa.install_button"
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all active:scale-95"
            style={{
              background: "linear-gradient(135deg, #bfefe0 0%, #a8e6d3 100%)",
              color: "#1e7a60",
            }}
          >
            <Download className="w-3.5 h-3.5" />
            Install
          </button>
          <button
            type="button"
            onClick={dismissChrome}
            aria-label="Dismiss install banner"
            className="ml-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (showIosBanner) {
    return (
      <div
        style={{
          position: "fixed",
          bottom: "100px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 9998,
          width: "calc(100vw - 32px)",
          maxWidth: "360px",
        }}
      >
        <div className="relative bg-white rounded-2xl p-5 shadow-2xl border border-border text-sm">
          <button
            type="button"
            onClick={dismissIos}
            aria-label="Dismiss iOS install card"
            className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl gradient-mint flex items-center justify-center text-lg flex-shrink-0">
              ✨
            </div>
            <div>
              <p className="font-bold text-foreground">Install Aura</p>
              <p className="text-xs text-muted-foreground">
                Add to your home screen
              </p>
            </div>
          </div>
          <p className="text-muted-foreground text-xs leading-relaxed">
            Tap the{" "}
            <span className="inline-flex items-center gap-0.5 font-semibold text-foreground">
              <Share className="w-3 h-3" /> Share
            </span>{" "}
            icon in Safari, then tap{" "}
            <strong className="text-foreground">Add to Home Screen</strong>
          </p>
        </div>
      </div>
    );
  }

  return null;
}
