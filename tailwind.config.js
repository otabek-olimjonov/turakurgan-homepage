/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1a5276',
          50: '#eaf1f8',
          100: '#c5d9ed',
          200: '#9fc1e1',
          300: '#79a9d6',
          400: '#5391ca',
          500: '#2d79bf',
          600: '#1a5276',
          700: '#154260',
          800: '#10324a',
          900: '#0b2134',
        },
        secondary: {
          DEFAULT: '#27ae60',
          50: '#e9f7ef',
          100: '#c8eed8',
          200: '#a6e4c0',
          300: '#84daa8',
          400: '#63cf90',
          500: '#41c578',
          600: '#27ae60',
          700: '#1f8b4d',
          800: '#176839',
          900: '#0f4526',
        },
        background: '#f8f9fa',
        foreground: '#1c1c1c',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Merriweather', 'serif'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(28px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        progress: {
          '0%': { width: '0%' },
          '100%': { width: '100%' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.65s ease-out both',
        progress: 'progress 6s linear forwards',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
