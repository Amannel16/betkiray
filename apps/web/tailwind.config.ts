import plugin from "tailwindcss/plugin";
import animate from "tailwindcss-animate";
import { brand } from "../../packages/shared/src/brand";
import type { Config } from "tailwindcss";

const channels = (hex: string) => hex.slice(1).match(/.{2}/g)!.map(value => parseInt(value, 16)).join(" ");
const kebab = (key: string) => key.replace(/[A-Z]/g, letter => "-"+letter.toLowerCase());
const rgb = (name: string) => "rgb(var(--"+name+") / <alpha-value>)";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
        display: ["Playfair Display", "Georgia", "serif"],
      },
      colors: {
        brand: {
          blue: rgb("brand-primary-rgb"), hover: rgb("brand-primary-hover-rgb"),
          dark: rgb("brand-primary-dark-rgb"), light: rgb("brand-primary-light-rgb"),
          orange: rgb("brand-orange-rgb"), "orange-hover": rgb("brand-orange-hover-rgb"),
          "orange-light": rgb("brand-orange-light-rgb"), ink: rgb("brand-text-primary-rgb"),
        },
        border: rgb("border"),
        input: rgb("input"),
        ring: rgb("ring"),
        background: rgb("background"),
        foreground: rgb("foreground"),
        primary: {
          DEFAULT: rgb("primary"),
          foreground: rgb("primary-foreground"),
        },
        secondary: {
          DEFAULT: rgb("secondary"),
          foreground: rgb("secondary-foreground"),
        },
        destructive: {
          DEFAULT: rgb("destructive"),
          foreground: rgb("destructive-foreground"),
        },
        muted: {
          DEFAULT: rgb("muted"),
          foreground: rgb("muted-foreground"),
        },
        accent: {
          DEFAULT: rgb("accent"),
          foreground: rgb("accent-foreground"),
        },
        success: {
          DEFAULT: rgb("success"),
          foreground: rgb("success-foreground"),
        },
        popover: {
          DEFAULT: rgb("popover"),
          foreground: rgb("popover-foreground"),
        },
        card: {
          DEFAULT: rgb("card"),
          foreground: rgb("card-foreground"),
        },
        sidebar: {
          DEFAULT: rgb("sidebar-background"),
          foreground: rgb("sidebar-foreground"),
          primary: rgb("sidebar-primary"),
          "primary-foreground": rgb("sidebar-primary-foreground"),
          accent: rgb("sidebar-accent"),
          "accent-foreground": rgb("sidebar-accent-foreground"),
          border: rgb("sidebar-border"),
          ring: rgb("sidebar-ring"),
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        soft: "var(--shadow-soft)",
        medium: "var(--shadow-medium)",
        elevated: "var(--shadow-elevated)",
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
        "slide-up": {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "slide-down": {
          from: { opacity: "0", transform: "translateY(-20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.95)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "slide-up": "slide-up 0.5s ease-out",
        "slide-down": "slide-down 0.5s ease-out",
        "scale-in": "scale-in 0.3s ease-out",
      },
    },
  },
  plugins: [animate, plugin(({ addBase }) => {
    const variables = Object.entries(brand).flatMap(([key, value]) => {
      const name = "--brand-"+kebab(key);
      return [[name, value], [name+"-rgb", channels(value)]];
    });
    addBase({ ":root": Object.fromEntries(variables) });
  })],
} satisfies Config;
