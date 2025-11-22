/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      // Custom 14px base font size (matches styles.scss body { font-size: 14px; })
      // This makes 1rem = 14px throughout the app for intellisense accuracy
      fontSize: {
        xs: ['0.75rem', '1rem'],      // 10.5px
        sm: ['0.857rem', '1.25rem'],  // 12px (12 / 14 = 0.857)
        base: ['1rem', '1.5rem'],     // 14px
        md: ['1.071rem', '1.5rem'],   // 15px (15 / 14 = 1.071)
        lg: ['1.143rem', '1.75rem'],  // 16px (16 / 14 = 1.143)
        xl: ['1.286rem', '1.75rem'],  // 18px (18 / 14 = 1.286)
        '2xl': ['1.5rem', '2rem'],    // 21px
        '3xl': ['1.875rem', '2.25rem'], // 26.25px
        '4xl': ['2.25rem', '2.5rem'], // 31.5px
        '5xl': ['3rem', '1'],         // 42px
        '6xl': ['3.75rem', '1'],      // 52.5px
        '7xl': ['4.5rem', '1'],       // 63px
        '8xl': ['6rem', '1'],         // 84px
        '9xl': ['8rem', '1'],         // 112px
      },
      // Map PrimeNG CSS variables to Tailwind colors (direct var() mapping per request)
      colors: {
        primary: {
          DEFAULT: 'var(--p-primary-color)',
          50: 'var(--p-primary-50)',
          100: 'var(--p-primary-100)',
          200: 'var(--p-primary-200)',
          300: 'var(--p-primary-300)',
          400: 'var(--p-primary-400)',
          500: 'var(--p-primary-500)',
          600: 'var(--p-primary-600)',
          700: 'var(--p-primary-700)',
          800: 'var(--p-primary-800)',
          900: 'var(--p-primary-900)',
          950: 'var(--p-primary-950)',
        },
        surface: {
          0: 'var(--p-surface-0)',
          50: 'var(--p-surface-50)',
          100: 'var(--p-surface-100)',
          200: 'var(--p-surface-200)',
          300: 'var(--p-surface-300)',
          400: 'var(--p-surface-400)',
          500: 'var(--p-surface-500)',
          600: 'var(--p-surface-600)',
          700: 'var(--p-surface-700)',
          800: 'var(--p-surface-800)',
          900: 'var(--p-surface-900)',
          950: 'var(--p-surface-950)',
        },
        success: {
          DEFAULT: 'var(--p-success-color)',
          50: 'var(--p-success-50)',
          100: 'var(--p-success-100)',
          200: 'var(--p-success-200)',
          300: 'var(--p-success-300)',
          400: 'var(--p-success-400)',
          500: 'var(--p-success-500)',
          600: 'var(--p-success-600)',
          700: 'var(--p-success-700)',
          800: 'var(--p-success-800)',
          900: 'var(--p-success-900)',
          950: 'var(--p-success-950)',
        },
        danger: {
          DEFAULT: 'var(--p-danger-color)',
          50: 'var(--p-danger-50)',
          100: 'var(--p-danger-100)',
          200: 'var(--p-danger-200)',
          300: 'var(--p-danger-300)',
          400: 'var(--p-danger-400)',
          500: 'var(--p-danger-500)',
          600: 'var(--p-danger-600)',
          700: 'var(--p-danger-700)',
          800: 'var(--p-danger-800)',
          900: 'var(--p-danger-900)',
          950: 'var(--p-danger-950)',
        },
        warn: {
          DEFAULT: 'var(--p-warn-color)',
          50: 'var(--p-warn-50)',
          100: 'var(--p-warn-100)',
          200: 'var(--p-warn-200)',
          300: 'var(--p-warn-300)',
          400: 'var(--p-warn-400)',
          500: 'var(--p-warn-500)',
          600: 'var(--p-warn-600)',
          700: 'var(--p-warn-700)',
          800: 'var(--p-warn-800)',
          900: 'var(--p-warn-900)',
          950: 'var(--p-warn-950)',
        },
        info: {
          DEFAULT: 'var(--p-info-color)',
          50: 'var(--p-info-50)',
          100: 'var(--p-info-100)',
          200: 'var(--p-info-200)',
          300: 'var(--p-info-300)',
          400: 'var(--p-info-400)',
          500: 'var(--p-info-500)',
          600: 'var(--p-info-600)',
          700: 'var(--p-info-700)',
          800: 'var(--p-info-800)',
          900: 'var(--p-info-900)',
          950: 'var(--p-info-950)',
        },
        muted: {
          DEFAULT: 'var(--p-muted-color)',
          50: 'var(--p-muted-50)',
          100: 'var(--p-muted-100)',
          200: 'var(--p-muted-200)',
          300: 'var(--p-muted-300)',
          400: 'var(--p-muted-400)',
          500: 'var(--p-muted-500)',
          600: 'var(--p-muted-600)',
          700: 'var(--p-muted-700)',
          800: 'var(--p-muted-800)',
          900: 'var(--p-muted-900)',
          950: 'var(--p-muted-950)',
        },
        secondary: {
          DEFAULT: 'var(--p-secondary-color)',
          50: 'var(--p-secondary-50)',
          100: 'var(--p-secondary-100)',
          200: 'var(--p-secondary-200)',
          300: 'var(--p-secondary-300)',
          400: 'var(--p-secondary-400)',
          500: 'var(--p-secondary-500)',
          600: 'var(--p-secondary-600)',
          700: 'var(--p-secondary-700)',
          800: 'var(--p-secondary-800)',
          900: 'var(--p-secondary-900)',
          950: 'var(--p-secondary-950)',
        },
        dark: {
          DEFAULT: 'var(--p-dark-color)',
          50: 'var(--p-dark-50)',
          100: 'var(--p-dark-100)',
          200: 'var(--p-dark-200)',
          300: 'var(--p-dark-300)',
          400: 'var(--p-dark-400)',
          500: 'var(--p-dark-500)',
          600: 'var(--p-dark-600)',
          700: 'var(--p-dark-700)',
          800: 'var(--p-dark-800)',
          900: 'var(--p-dark-900)',
          950: 'var(--p-dark-950)',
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
