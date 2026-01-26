/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/client/**/*.{js,jsx,ts,tsx}',
    './src/client/index.html',
  ],
  theme: {
    extend: {
      colors: {
        // Globomantics Robotics brand colors
        globo: {
          primary: '#51B5B1',      // Primary teal
          'primary-dark': '#528C81', // Muted teal for hover states
          secondary: '#528C81',     // Secondary color (same as primary-dark for consistency)
          accent: '#BDFEF2',       // Light cyan accent
          dark: '#212121',         // Dark background
          'text-dark': '#5E5E5E',  // Text dark
          'text-medium': '#9C9C9C', // Text medium
        },
        // Severity color mapping (colorblind-friendly)
        severity: {
          critical: '#991b1b', // Dark red
          high: '#c2410c',    // Orange
          medium: '#a16207',  // Amber
          low: '#1e40af',     // Blue
        },
      },
      fontFamily: {
        sans: ['Open Sans', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      backgroundImage: {
        'globo-gradient': 'linear-gradient(to right, #f05a28, #e80a89)',
      },
    },
  },
  plugins: [],
};
