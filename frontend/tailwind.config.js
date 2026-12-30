/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#eef3fe',
          100: '#dbe5fd',
          200: '#bfd3fb',
          300: '#93b5f9',
          400: '#608ef4',
          500: '#3b6bef',
          600: '#254de3',
          700: '#1d3bd1',
          800: '#1e32a9',
          900: '#1e2f85',
        },
        surface: {
          50: '#f8f9fc',
          100: '#f1f3f9',
          200: '#e6e9f2',
          300: '#d3d9e8',
        },
        ink: {
          900: '#111527',
          700: '#3a415c',
          500: '#6a7192',
          400: '#8f96b0',
        },
        success: { light: '#dcfce9', DEFAULT: '#16a34a', dark: '#15803d' },
        warning: { light: '#fef3c7', DEFAULT: '#d97706', dark: '#b45309' },
        danger: { light: '#fee2e2', DEFAULT: '#dc2626', dark: '#b91c1c' },
        violet: { light: '#ede9fe', DEFAULT: '#7c3aed' },
        teal: { light: '#ccfbf1', DEFAULT: '#0d9488' },
      },
      boxShadow: {
        soft: '0 1px 3px rgba(17,21,39,0.04), 0 8px 24px -12px rgba(17,21,39,0.12)',
        card: '0 1px 2px rgba(17,21,39,0.05), 0 12px 32px -16px rgba(17,21,39,0.14)',
        pop: '0 24px 64px -24px rgba(37,77,227,0.28)',
      },
      borderRadius: {
        xl: '14px',
        '2xl': '18px',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        fadeUp: 'fadeUp .45s cubic-bezier(.2,.7,.3,1) both',
        fadeIn: 'fadeIn .3s ease both',
        scaleIn: 'scaleIn .25s cubic-bezier(.2,.7,.3,1) both',
      },
    },
  },
  plugins: [],
}
