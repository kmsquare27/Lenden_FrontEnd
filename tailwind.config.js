/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        customGreen: "#0FA05B26",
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
