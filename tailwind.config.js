/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      animation: {
        'flicker': 'flicker 3s ease-in-out infinite backwards',
        'flicker-slow': 'flickerSlow 4s ease-in-out infinite backwards',
      },
    },
  },
  plugins: [],
};
