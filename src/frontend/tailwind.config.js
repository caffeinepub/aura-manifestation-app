import typography from "@tailwindcss/typography";
import containerQueries from "@tailwindcss/container-queries";
import animate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["index.html", "src/**/*.{js,ts,jsx,tsx,html,css}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        nunito: ["Nunito", "system-ui", "sans-serif"],
      },
      colors: {
        border: "oklch(var(--border))",
        input: "oklch(var(--input))",
        ring: "oklch(var(--ring) / <alpha-value>)",
        background: "oklch(var(--background))",
        foreground: "oklch(var(--foreground))",
        primary: {
          DEFAULT: "oklch(var(--primary) / <alpha-value>)",
          foreground: "oklch(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "oklch(var(--secondary) / <alpha-value>)",
          foreground: "oklch(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "oklch(var(--destructive) / <alpha-value>)",
          foreground: "oklch(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "oklch(var(--muted) / <alpha-value>)",
          foreground: "oklch(var(--muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "oklch(var(--accent) / <alpha-value>)",
          foreground: "oklch(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "oklch(var(--popover))",
          foreground: "oklch(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "oklch(var(--card))",
          foreground: "oklch(var(--card-foreground))",
        },
        chart: {
          1: "oklch(var(--chart-1))",
          2: "oklch(var(--chart-2))",
          3: "oklch(var(--chart-3))",
          4: "oklch(var(--chart-4))",
          5: "oklch(var(--chart-5))",
        },
        sidebar: {
          DEFAULT: "oklch(var(--sidebar))",
          foreground: "oklch(var(--sidebar-foreground))",
          primary: "oklch(var(--sidebar-primary))",
          "primary-foreground": "oklch(var(--sidebar-primary-foreground))",
          accent: "oklch(var(--sidebar-accent))",
          "accent-foreground": "oklch(var(--sidebar-accent-foreground))",
          border: "oklch(var(--sidebar-border))",
          ring: "oklch(var(--sidebar-ring))",
        },
        neu: {
          bg: "#E8ECF0",
          card: "#EEF1F5",
          active: "#7EB6E8",
          "active-dark": "#5A9FD4",
          green: "#4CAF50",
          "green-light": "#66BB6A",
          text: "#4A5568",
          "text-secondary": "#718096",
          coral: "#EF5350",
        },
        mint: {
          50: "#F0FBF7",
          100: "#DCFBEF",
          200: "#BFEFE0",
          300: "#A8E6D3",
          400: "#7DD8BE",
          500: "#4DC9A4",
          600: "#2D9B7A",
          700: "#1E7A60",
        },
        sky: {
          50: "#F0F7FF",
          100: "#E0EFFE",
          200: "#C7DCFF",
          300: "#B5CDFF",
          400: "#85AEFF",
          500: "#5B8EF5",
        },
        peach: {
          100: "#FAD3B8",
          200: "#F6C7A6",
          300: "#F0B08C",
          400: "#E89060",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "2xl": "1.25rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(0,0,0,0.05)",
        card: "0 8px 24px rgba(17, 24, 39, 0.08)",
        nav: "0 4px 20px rgba(17, 24, 39, 0.1)",
        soft: "0 2px 12px rgba(17, 24, 39, 0.06)",
        "neu-raised": "8px 8px 16px rgba(163,177,198,0.6), -8px -8px 16px rgba(255,255,255,0.8)",
        "neu-raised-sm": "4px 4px 8px rgba(163,177,198,0.6), -4px -4px 8px rgba(255,255,255,0.8)",
        "neu-pressed": "inset 4px 4px 8px rgba(163,177,198,0.6), inset -4px -4px 8px rgba(255,255,255,0.8)",
        "neu-pressed-sm": "inset 3px 3px 6px rgba(163,177,198,0.6), inset -3px -3px 6px rgba(255,255,255,0.8)",
        "neu-lg": "10px 10px 20px rgba(163,177,198,0.6), -10px -10px 20px rgba(255,255,255,0.8)",
        "neu-btn": "6px 6px 12px rgba(163,177,198,0.6), -6px -6px 12px rgba(255,255,255,0.8)",
        "neumorphic-raised": "-3px -3px 8px rgba(255, 255, 255, 0.8), 4px 4px 12px rgba(163, 177, 198, 0.6)",
        "neumorphic-pressed": "inset -2px -2px 6px rgba(255, 255, 255, 0.8), inset 2px 2px 4px rgba(163, 177, 198, 0.6)",
        "neumorphic-btn": "-2px -2px 6px rgba(255, 255, 255, 0.8), 3px 3px 10px rgba(163, 177, 198, 0.6)",
        "neumorphic-lg": "-4px -4px 12px rgba(255, 255, 255, 0.8), 6px 6px 16px rgba(163, 177, 198, 0.6)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [typography, containerQueries, animate],
};
