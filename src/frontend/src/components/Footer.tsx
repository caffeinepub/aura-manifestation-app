export default function Footer() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineLink = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <footer className="mt-16 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1200px] mx-auto">
        <div className="aura-card px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full gradient-mint flex items-center justify-center text-sm">
                ✨
              </div>
              <div>
                <p className="font-bold text-foreground">Aura</p>
                <p className="text-muted-foreground text-xs">
                  Manifest your reality, daily.
                </p>
              </div>
            </div>

            <div className="flex gap-8 text-sm">
              <div className="flex flex-col gap-2 text-center">
                <p className="font-semibold text-foreground text-xs uppercase tracking-wide">
                  Practice
                </p>
                <a
                  href="/journal"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Journal
                </a>
                <a
                  href="/methods"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Methods
                </a>
                <a
                  href="/gratitude"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Gratitude
                </a>
              </div>
              <div className="flex flex-col gap-2 text-center">
                <p className="font-semibold text-foreground text-xs uppercase tracking-wide">
                  Tools
                </p>
                <a
                  href="/vision-board"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Vision Board
                </a>
                <a
                  href="/scripts"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Scripts
                </a>
                <a
                  href="/progress"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Progress
                </a>
              </div>
            </div>

            <p className="text-muted-foreground text-xs">
              &copy; {year}. Built with ❤️ using{" "}
              <a
                href={caffeineLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-mint-600 hover:text-mint-700 font-medium transition-colors"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
