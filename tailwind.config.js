/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#A85F32",
          soft: "#C67C4E",
          dark: "#6E3A1B",
          night: "#D58A55",
        },
        cream: "#F7F2EC",
        sand: "#F0E8DF",
        line: "#E8DDD2",
        ink: "#2B2420",
        muted: "#6F6258",
        night: {
          DEFAULT: "#15100D",
          card: "#211915",
          surface: "#2C221C",
          line: "#33281F",
          ink: "#F4ECE4",
          muted: "#B5A89C",
          header: "#2A1F18",
        },
        danger: { DEFAULT: "#B3412F", night: "#F08A78" },
        success: { DEFAULT: "#2E7D5B", night: "#6FD0A3" },
        warn: { DEFAULT: "#9A6212", night: "#F0B656" },
      },
    },
  },
  plugins: [],
}
