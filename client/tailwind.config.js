/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FBF7F0',
        cream: '#F4ECDF',
        sand: '#E9DDC8',
        line: '#E2D3BC',
        maroon: { 50: '#F8EEEC', 100: '#EFD9D6', 600: '#7E2329', DEFAULT: '#6B1D22', 800: '#511418', 900: '#360D10' },
        saffron: { 50: '#FCF1E3', 100: '#F8E0C2', DEFAULT: '#C4661D', 600: '#A9551A', light: '#DD8A3E' },
        gold: { DEFAULT: '#A98439', light: '#CFAE66', pale: '#EADCB7' },
        ink: { DEFAULT: '#2A1C17', soft: '#58463D', muted: '#857166' },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Mukta', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        deva: ['"Tiro Devanagari Hindi"', 'Mukta', 'serif'],
      },
      fontSize: {
        'display-xl': ['clamp(2.6rem, 5.6vw, 4.6rem)', { lineHeight: '1.02', letterSpacing: '-0.01em' }],
        'display-lg': ['clamp(2.1rem, 4vw, 3.3rem)', { lineHeight: '1.08', letterSpacing: '-0.005em' }],
        'display-md': ['clamp(1.7rem, 2.8vw, 2.35rem)', { lineHeight: '1.15' }],
      },
      maxWidth: { content: '76rem' },
      boxShadow: {
        soft: '0 1px 2px rgba(42,28,23,0.04), 0 8px 24px -12px rgba(42,28,23,0.18)',
        lift: '0 2px 4px rgba(42,28,23,0.05), 0 18px 40px -18px rgba(42,28,23,0.35)',
      },
      keyframes: {
        rise: { '0%': { opacity: 0, transform: 'translateY(14px)' }, '100%': { opacity: 1, transform: 'none' } },
        fade: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
      },
      animation: {
        rise: 'rise .8s cubic-bezier(.2,.7,.2,1) both',
        fade: 'fade .5s ease both',
      },
    },
  },
  plugins: [],
};
