/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        champagne: {
          50: '#FDFBF7',
          100: '#FAF5ED',
          200: '#F3E9D7',
          300: '#E8D5B7',
          400: '#D4B896',
          500: '#C9A876',
          600: '#B8945F',
        },
        cream: {
          50: '#FFFDF9',
          100: '#FBF6EE',
          200: '#F5EBDB',
        },
        ink: {
          300: '#B5A99A',
          500: '#8B7E6F',
          700: '#5A4F44',
          900: '#3D3530',
        },
        success: '#7FB069',
        warning: '#E8B86D',
        error: '#D49B9B',
        info: '#8BAABF',
        category: {
          work: '#8BAABF',
          study: '#B19CD9',
          life: '#F0B67F',
          health: '#7FB069',
          growth: '#C9A876',
        },
        mood: {
          happy: '#FFD699',
          calm: '#A8D8EA',
          fulfilled: '#C5E8B7',
          tired: '#D4C5B0',
          anxious: '#E8B86D',
          sad: '#B0C4DE',
        },
      },
      borderRadius: {
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '20px',
        '2xl': '24px',
      },
      boxShadow: {
        'soft': '0 2px 12px rgba(201, 168, 118, 0.06)',
        'card': '0 4px 20px rgba(201, 168, 118, 0.08)',
        'float': '0 8px 32px rgba(201, 168, 118, 0.12)',
        'nav': '0 -2px 12px rgba(201, 168, 118, 0.06)',
      },
      fontFamily: {
        sans: ['"PingFang SC"', '"Noto Sans SC"', '"Microsoft YaHei"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display': ['32px', { lineHeight: '1.3', fontWeight: '600' }],
        'h1': ['24px', { lineHeight: '1.35', fontWeight: '600' }],
        'h2': ['20px', { lineHeight: '1.4', fontWeight: '600' }],
        'h3': ['18px', { lineHeight: '1.4', fontWeight: '500' }],
        'body': ['16px', { lineHeight: '1.6' }],
        'body-sm': ['14px', { lineHeight: '1.5' }],
        'caption': ['12px', { lineHeight: '1.4' }],
      },
      animation: {
        'gentle-bounce': 'gentle-bounce 0.6s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
        'slide-up': 'slide-up 0.4s ease-out',
        'scale-in': 'scale-in 0.2s ease-out',
      },
      keyframes: {
        'gentle-bounce': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
