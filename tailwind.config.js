/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1E3A8A',
          hover: '#1E40AF',
          active: '#172554',
          soft: '#EFF6FF',
          border: '#BFDBFE',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#334155',
          hover: '#1E293B',
          soft: '#F1F5F9',
          border: '#CBD5E1',
          foreground: '#FFFFFF',
        },
        success: {
          DEFAULT: '#15803D',
          soft: '#DCFCE7',
          border: '#BBF7D0',
          foreground: '#FFFFFF',
        },
        warning: {
          DEFAULT: '#B45309',
          soft: '#FEF3C7',
          border: '#FDE68A',
          foreground: '#FFFFFF',
        },
        danger: {
          DEFAULT: '#B91C1C',
          soft: '#FEE2E2',
          border: '#FECACA',
          foreground: '#FFFFFF',
        },
        background: '#F8FAFC',
        surface: '#FFFFFF',
        surfaceAlt: '#F1F5F9',
        ink: '#0F172A',
        muted: '#64748B',
        border: '#E2E8F0',
      },
      fontFamily: {
        sans: ['Inter_400Regular', 'Inter', 'sans-serif'],
        medium: ['Inter_500Medium', 'Inter', 'sans-serif'],
        semibold: ['Inter_600SemiBold', 'Inter', 'sans-serif'],
        bold: ['Inter_700Bold', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '14px',
        xl: '18px',
      },
    },
  },
  plugins: [],
};
