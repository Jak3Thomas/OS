/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fdf4f3',
          100: '#fce8e5',
          200: '#fad5d0',
          300: '#f6b5ac',
          400: '#f0897f',
          500: '#e55d4f',
          600: '#d13f2f',
          700: '#af2f23',
          800: '#912921',
          900: '#782722',
          950: '#41110d',
        },
      },
    },
  },
  plugins: [],
}
