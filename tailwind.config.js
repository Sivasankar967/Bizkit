/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#2563EB",
        success: "#16A34A",
        warning: "#EA580C",
        danger: "#DC2626",
        background: "#F8FAFC",
        ink: "#0F172A",
        muted: "#64748B",
      },
    },
  },
  plugins: [],
};
