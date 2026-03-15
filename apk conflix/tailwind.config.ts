// FILE: tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#E91E8C',
          secondary: '#FF6B6B',
          50: '#fdf2f8',
          100: '#fce7f3',
          200: '#fbcfe8',
          300: '#f9a8d4',
          400: '#f472b6',
          500: '#E91E8C',
          600: '#db2777',
          700: '#be185d',
          800: '#9d174d',
          900: '#831843',
        },
        dark: {
          bg: '#0F0F14',
          sidebar: '#16161E',
          card: '#1E1E28',
          border: '#2A2A38',
          text: '#E8E8F0',
          muted: '#8888A0',
        },
        light: {
          bg: '#F8F9FE',
          sidebar: '#FFFFFF',
          card: '#FFFFFF',
          border: '#E8E8F0',
          text: '#1A1A2E',
          muted: '#6B7280',
        },
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #E91E8C 0%, #FF6B6B 100%)',
        'brand-gradient-soft': 'linear-gradient(135deg, rgba(233,30,140,0.1) 0%, rgba(255,107,107,0.1) 100%)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'brand': '0 4px 24px rgba(233,30,140,0.25)',
        'card': '0 2px 8px rgba(0,0,0,0.08)',
        'card-dark': '0 2px 8px rgba(0,0,0,0.3)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'pulse-brand': 'pulseBrand 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        pulseBrand: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(233,30,140,0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(233,30,140,0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
