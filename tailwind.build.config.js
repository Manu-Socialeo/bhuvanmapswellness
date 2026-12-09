/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./public/**/*.html",
    "./public/js/**/*.js",
    "!./public/js/vendor/**"
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F4F7F2',
        sage: {
          50: '#F7FAF6',
          100: '#EAF1E9',
          200: '#DCE8DD',
          300: '#C3D8C4',
          400: '#8FB993',
          500: '#6CA382',
          600: '#538466',
          700: '#3F644E',
          800: '#2E4939',
          900: '#1D3B2B',
          950: '#14281D',
        },
        forest: {
          700: '#234631',
          800: '#1A3625',
          850: '#1A3325',
          900: '#162E21',
          950: '#0E1D14',
        },
        sand: {
          50: '#FDFCF9',
          100: '#F8F6F0',
          200: '#ECE6D8',
          300: '#D9CFB8',
          400: '#C1B291',
        },
        brand: {
          forest: '#162E21',
          green: '#2C4E3A',
          sage: '#C2DDD0',
          mint: '#E8F3ED',
          cream: '#FAFAF7',
        },
        app: {
          dark: '#090D14',
          sidebar: '#0C111C',
          card: '#111827',
          border: '#1E293B',
          subtle: '#162032',
          input: '#151E2E',
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        'arch': '160px 160px 16px 16px',
        'arch-sm': '100px 100px 12px 12px',
        'arch-card': '120px 120px 24px 24px',
      }
    },
  },
  plugins: [],
};
