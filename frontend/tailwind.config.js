/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
  extend: {
    colors: {
      background: "#F4F6FB",
      surface: "rgba(255,255,255,0.7)",
      primary: "#111827",
      secondary: "#6B7280",
      accent: "#6366F1"
    },
    borderRadius: {
      xl: "1rem",
      "2xl": "1.25rem",
      "3xl": "1.75rem"
    },
    boxShadow: {
      glass:
        "0 10px 30px rgba(0,0,0,0.08)",
      soft:
        "0 4px 12px rgba(0,0,0,0.06)"
    },
    backdropBlur: {
      xs: "2px"
    }
  }
  },
  plugins: [],
};
