/** Build-time Tailwind (replaces the in-browser CDN compiler, which re-scanned the DOM on every change and caused jank). */
import colors from './tailwind.colors.js';

export default {
  content: [
    './index.html',
    './*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './pages/**/*.{ts,tsx}',
    './contexts/**/*.{ts,tsx}',
    './utils/**/*.{ts,tsx}',
    './hooks/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', '"Helvetica Neue"', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
      },
      colors,
      // Shadows that sit under menus and toasts (black at an opacity, like the rest of the site).
      boxShadow: {
        menu: '0 18px 50px rgb(0 0 0 / 0.7)',
        dropdown: '0 2px 8px rgb(0 0 0 / 0.4)',
        toast: '0 8px 30px rgb(0 0 0 / 0.6)',
      },
      transitionTimingFunction: {
        netflix: 'cubic-bezier(0.5, 0, 0.1, 1)',
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'fade-in-up': { '0%': { opacity: '0', transform: 'translate3d(0,1rem,0)' }, '100%': { opacity: '1', transform: 'translate3d(0,0,0)' } },
        'zoom-in': { '0%': { opacity: '0', transform: 'scale(0.97)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        pulse: { '50%': { opacity: '.5' } },
        'genie-in': {
          from: { transform: 'scale(0)', opacity: '0', 'clip-path': 'inset(45% 45% 45% 45% round 50%)' },
          to: { transform: 'scale(1)', opacity: '1', 'clip-path': 'inset(0% 0% 0% 0% round 0%)' },
        },
        'genie-out': {
          from: { transform: 'scale(1)', opacity: '1', 'clip-path': 'inset(0% 0% 0% 0% round 0%)' },
          to: { transform: 'scale(0)', opacity: '0', 'clip-path': 'inset(45% 45% 45% 45% round 50%)' },
        },
        'toast-in': { '0%': { opacity: '0', transform: 'translate3d(0,16px,0) scale(0.98)' }, '100%': { opacity: '1', transform: 'translate3d(0,0,0) scale(1)' } },
        'dropdown-in': { '0%': { opacity: '0', transform: 'translate3d(0,-8px,0) scale(0.98)' }, '100%': { opacity: '1', transform: 'translate3d(0,0,0) scale(1)' } },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out both',
        'fade-in-fast': 'fade-in 0.25s ease-out both',
        'fade-in-up': 'fade-in-up 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
        'zoom-in': 'zoom-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) both',
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'genie-in': 'genie-in 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards',
        'genie-out': 'genie-out 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards',
        'toast-in': 'toast-in 0.42s cubic-bezier(0.16, 1, 0.3, 1) both',
        'dropdown-in': 'dropdown-in 0.24s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
    },
  },
  plugins: [],
};
