/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        primary: token('primary'),
        secondary: token('secondary'),
        accent: token('accent'),
        matcha: token('matcha'),
        fuji: token('fuji'),
        success: token('success'),
        danger: token('danger'),
        background: token('bg'),
        surface: token('surface'),
        'surface-2': token('surface-2'),
        line: token('line'),
        text: token('ink'),
        ink: token('ink'),
        muted: token('muted')
      },
      fontFamily: {
        japanese: ['"Noto Sans JP"', 'sans-serif'],
        body: ['Inter', '"Noto Sans JP"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 1px 2px rgb(0 0 0 / 0.04), 0 4px 16px -4px rgb(0 0 0 / 0.08)',
        lift: '0 2px 4px rgb(0 0 0 / 0.04), 0 16px 32px -12px rgb(0 0 0 / 0.18)'
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        pop: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '60%': { transform: 'scale(1.04)', opacity: '1' },
          '100%': { transform: 'scale(1)' }
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-6px)' },
          '75%': { transform: 'translateX(6px)' }
        }
      },
      animation: {
        'fade-up': 'fade-up 0.4s ease-out both',
        pop: 'pop 0.35s ease-out both',
        shake: 'shake 0.3s ease-in-out'
      }
    }
  },
  plugins: []
};
