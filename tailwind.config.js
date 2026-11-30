/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          50: '#F6F9F5',
          100: '#ECF3EB',
          200: '#DCE8DC',
          300: '#C2D7C3',
          400: '#94BA96',
          500: '#649767',
          600: '#4D7A50',
          700: '#3D6040',
          800: '#2F4B32',
          900: '#1D3B2B',
          950: '#14281D',
        },
        forest: {
          800: '#1E3B2B',
          850: '#1A3325',
          900: '#152B1F',
          950: '#0E1D15',
        },
        sand: {
          50: '#FDFCF9',
          100: '#F8F6F0',
          200: '#ECE6D8',
          300: '#D9CFB8',
          400: '#C1B291',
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
}

