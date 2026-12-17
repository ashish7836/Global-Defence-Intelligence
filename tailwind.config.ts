import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#04060a',
        ink: '#070b12',
        panel: '#0b1119',
        panel2: '#0f1721',
        graphite: '#141d29',
        line: '#1b2634',
        line2: '#243244',
        silver: '#c8d3e1',
        muted: '#7d8b9e',
        accent: '#4c8dff',
        accent2: '#6ea8fe',
        cyan: '#39c6d6',
        amber: '#e0a458',
        rose: '#d9695f',
        jade: '#3fae8a',
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 0 rgba(255,255,255,0.03) inset, 0 18px 40px -24px rgba(0,0,0,0.9)',
        glow: '0 0 0 1px rgba(76,141,255,0.25), 0 0 30px -8px rgba(76,141,255,0.35)',
      },
      letterSpacing: { widest2: '0.18em' },
      keyframes: {
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'none' } },
        pulseSoft: { '0%,100%': { opacity: '0.5' }, '50%': { opacity: '1' } },
      },
      animation: {
        fadeUp: 'fadeUp 0.45s cubic-bezier(0.22,1,0.36,1) both',
        pulseSoft: 'pulseSoft 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
export default config;
