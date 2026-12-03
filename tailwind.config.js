/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#102a43', 900: '#163a59', 800: '#1f4b6d', 700: '#2c6388' },
        teal: { 500: '#11a99a', 600: '#07877d' },
        paper: '#f5f7fa',
      },
      boxShadow: { panel: '0 12px 35px rgba(16,42,67,.07)' },
    },
  },
  plugins: [],
}
