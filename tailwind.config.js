/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#050B18',
          900: '#050B18',
          800: '#0A1224',
          700: '#0F1A33',
          600: '#152244',
        },
        ice: {
          DEFAULT: '#1677FF',
          400: '#3B8FFF',
          500: '#1677FF',
          600: '#0E5FD1',
        },
        cyan: {
          DEFAULT: '#00D9FF',
          400: '#33E1FF',
          500: '#00D9FF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(22, 119, 255, 0.5)',
      },
    },
  },
  plugins: [],
};
