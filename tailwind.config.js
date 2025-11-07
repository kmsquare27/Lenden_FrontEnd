/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        customGreen: "#0FA05B26",
        primary: "rgb(var(--p-primary-500) / <alpha-value>)",
        "primary-contrast": "rgb(var(--p-primary-contrast) / <alpha-value>)",
        "primary-50": "rgb(var(--p-primary-50) / <alpha-value>)",
        "primary-100": "rgb(var(--p-primary-100) / <alpha-value>)",
        "primary-200": "rgb(var(--p-primary-200) / <alpha-value>)",
        "primary-300": "rgb(var(--p-primary-300) / <alpha-value>)",
        "primary-400": "rgb(var(--p-primary-400) / <alpha-value>)",
        "primary-500": "rgb(var(--p-primary-500) / <alpha-value>)",
        "primary-600": "rgb(var(--p-primary-600) / <alpha-value>)",
        "primary-700": "rgb(var(--p-primary-700) / <alpha-value>)",
        "primary-800": "rgb(var(--p-primary-800) / <alpha-value>)",
        "primary-900": "rgb(var(--p-primary-900) / <alpha-value>)",
        "primary-950": "rgb(var(--p-primary-950) / <alpha-value>)",
        surface: {
          0: "rgb(var(--p-surface-0) / <alpha-value>)",
          50: "rgb(var(--p-surface-50) / <alpha-value>)",
          100: "rgb(var(--p-surface-100) / <alpha-value>)",
          200: "rgb(var(--p-surface-200) / <alpha-value>)",
          300: "rgb(var(--p-surface-300) / <alpha-value>)",
          400: "rgb(var(--p-surface-400) / <alpha-value>)",
          500: "rgb(var(--p-surface-500) / <alpha-value>)",
          600: "rgb(var(--p-surface-600) / <alpha-value>)",
          700: "rgb(var(--p-surface-700) / <alpha-value>)",
          800: "rgb(var(--p-surface-800) / <alpha-value>)",
          900: "rgb(var(--p-surface-900) / <alpha-value>)",
          950: "rgb(var(--p-surface-950) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        dmsans: ["DM Sans", "sans-serif"],
      },
    },
  },
  plugins: [require('tailwindcss-primeui')],
  corePlugins: {
    // Disable conflicting base styles that might interfere with PrimeNG
    preflight: true,
  },
};
