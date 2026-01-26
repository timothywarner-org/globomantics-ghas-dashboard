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
          primary: '#1a365d',
          secondary: '#2c5282',
          accent: '#ed8936',
          light: '#ebf8ff',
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
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
};
