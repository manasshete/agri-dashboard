/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primaryBlue: "#1A73E8",
        deepNavy: "#0D2B55",
        surfaceWhite: "#F8FAFC",
        cardWhite: "#FFFFFF",
        agriGreen: "#2E7D32",
        threatAmber: "#F59E0B",
        threatRed: "#DC2626",
        sprayCyan: "#06B6D4",
        textPrimary: "#1C1C1E",
        textSecondary: "#6B7280",
        borderDefault: "#E5E7EB",
        botBubble: "#EFF6FF",
        wheatGold: "#D97706",
        harvestOrange: "#EA580C",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
        button: "8px",
      },
      boxShadow: {
        card: "0 2px 8px rgba(0,0,0,0.08)",
      },
      spacing: {
        18: "4.5rem",
      },
      minHeight: {
        touch: "44px",
      },
      minWidth: {
        touch: "44px",
      },
    },
  },
  plugins: [],
};
