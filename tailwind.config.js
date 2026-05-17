/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: {
          primary: "#0A0A0F",
          secondary: "#12121A",
          surface: "#1A1A28",
        },
        accent: {
          blue: "#3B82F6",
          cyan: "#06B6D4",
          rouge: "#EF4444",
          vert: "#22C55E",
        },
        text: {
          primary: "#F1F5F9",
          secondary: "#94A3B8",
          muted: "#475569",
        },
        border: {
          default: "rgba(255,255,255,0.08)",
          active: "rgba(59,130,246,0.5)",
        },
      },
      borderRadius: {
        card: "16px",
        button: "12px",
        pill: "999px",
      },
    },
  },
  plugins: [],
}
