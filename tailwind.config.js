/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enable class-based dark mode
  theme: {
    extend: {
      colors: {
        // Primary brand palette — deep violet/indigo
        primary: {
          50:  '#f0f0ff',
          100: '#e0e1ff',
          200: '#c5c7fd',
          300: '#a5a1fb',
          400: '#8873f7',
          500: '#7152f3', // Main brand color
          600: '#6037e0',
          700: '#5029c7',
          800: '#4122a2',
          900: '#391f84',
          950: '#22114e',
        },
        // Success / Income green
        success: {
          50:  '#ecfdf5',
          100: '#d1fae5',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
        },
        // Danger / Expense red-rose
        danger: {
          50:  '#fff1f2',
          100: '#ffe4e6',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
          700: '#be123c',
        },
        // Warning / Budget amber
        warning: {
          50:  '#fffbeb',
          100: '#fef3c7',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        // Neutral grays (used for cards, backgrounds)
        surface: {
          50:  '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          850: '#172033',
          900: '#0f172a',
          950: '#080e1c',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'card':     '0 2px 12px 0 rgba(0,0,0,0.08)',
        'card-md':  '0 4px 24px 0 rgba(0,0,0,0.12)',
        'card-dark':'0 2px 12px 0 rgba(0,0,0,0.4)',
        'primary':  '0 4px 20px 0 rgba(113,82,243,0.35)',
        'success':  '0 4px 20px 0 rgba(16,185,129,0.3)',
        'danger':   '0 4px 20px 0 rgba(244,63,94,0.3)',
        'glow':     '0 0 30px rgba(113,82,243,0.2)',
      },
      animation: {
        'fade-in':      'fadeIn 0.3s ease-out',
        'slide-up':     'slideUp 0.3s ease-out',
        'slide-down':   'slideDown 0.25s ease-out',
        'bounce-sm':    'bounceSm 0.5s ease-in-out',
        'pulse-slow':   'pulse 3s ease-in-out infinite',
        'spin-slow':    'spin 2s linear infinite',
        'scale-in':     'scaleIn 0.2s ease-out',
        'shimmer':      'shimmer 1.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:    { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp:   { '0%': { transform: 'translateY(20px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        slideDown: { '0%': { transform: 'translateY(-10px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        bounceSm:  { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-4px)' } },
        scaleIn:   { '0%': { transform: 'scale(0.9)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #7152f3 0%, #a855f7 100%)',
        'gradient-success': 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
        'gradient-danger':  'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)',
        'gradient-warning': 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
        'gradient-dark':    'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        'shimmer-bg':       'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.12) 50%, transparent 100%)',
      },
      spacing: {
        'safe-b': 'env(safe-area-inset-bottom)', // iOS safe area
        'nav': '4rem', // bottom nav height
      },
      screens: {
        'xs': '375px',
      },
    },
  },
  plugins: [],
}
