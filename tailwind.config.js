/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        customGreen: "#0FA05B26",
        primary: "#0083CB",
      },
      fontFamily: {
        inter: ["Inter", "sans-serif"],
        poppins: ["Poppins", "sans-serif"],
      },
    },
  },
  plugins: [],
  corePlugins: {
    // Disable conflicting base styles that might interfere with PrimeNG
    preflight: true,
  },
};
