/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'avalanche': {
          'red': '#E84142',
          'gray': '#1A1B23',
        }
      }
    },
  },
  plugins: [],
}
