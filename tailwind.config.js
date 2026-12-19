/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        burgundy: {
          DEFAULT: '#4A1827',
          dark: '#2D0F18',
          light: '#6E243B',
          deep: '#1D0A10',
          hover: '#5c1f31',
        },
        ivory: {
          DEFAULT: '#F6F1E9',
          light: '#FDFBF8',
          warm: '#EDE5D8',
          border: '#E8DFD5',
        },
        champagne: {
          DEFAULT: '#C7A98A',
          light: '#DFC29E',
          dark: '#9F8060',
          accent: '#E6D3BE',
        },
        charcoal: {
          DEFAULT: '#232323',
          light: '#5A5655',
          muted: '#7B7775',
        },
        blush: {
          soft: '#E9D8D5',
          rose: '#805665',
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        'luxury-sm': '0 2px 10px rgba(74, 24, 39, 0.05)',
        'luxury': '0 10px 30px rgba(74, 24, 39, 0.08)',
        'luxury-lg': '0 20px 50px rgba(45, 15, 24, 0.14)',
        'gold-glow': '0 0 25px rgba(199, 169, 138, 0.25)',
      },
      animation: {
        'marquee': 'marquee 35s linear infinite',
        'marquee-reverse': 'marquee-reverse 35s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-reverse': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
      }
    },
  },
  plugins: [],
}
