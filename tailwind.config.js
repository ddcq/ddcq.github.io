const fonts = {
  aqua: "'Agbalumo', system-ui",
  dark: "'Montserrat Variable', system-ui",
  synthwave: "'Courier Prime', monospace",
  cupcake: 'Nothing You Could Do',
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class', '[color-scheme="dark"]'],
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './src/**/*.{js,ts,jsx,tsx}'],

  theme: {
    fontFamily: {
      title: ['Nothing You Could Do', 'cursive'],
    },

    extend: {
      // ── Border radius ──────────────────────────────────────────
      borderRadius: {
        xs: '4px',
        sm: '6px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '24px',
      },

      // ── Transition duration ─────────────────────────────────────
      transitionDuration: {
        250: '250ms',
        400: '400ms',
      },

      // ── Shadows ─────────────────────────────────────────────────
      boxShadow: {
        subtle: '0 1px 2px 0 rgb(0 0 0 / 0.03)',
        elevated: '0 4px 16px rgb(0 0 0 / 0.06)',
        glow: '0 0 24px rgb(59 130 246 / 0.15)',
        'glow-lg': '0 0 48px rgb(59 130 246 / 0.15)',
      },

      // ── Typographic scale ──────────────────────────────────────
      fontSize: {
        display: ['4rem', { lineHeight: '1.1', letterSpacing: '-0.04em', fontWeight: '700' }],
        'heading-1': ['3rem', { lineHeight: '1.2', letterSpacing: '-0.03em', fontWeight: '600' }],
        'heading-2': ['2.25rem', { lineHeight: '1.25', letterSpacing: '-0.02em', fontWeight: '600' }],
        'heading-3': ['1.5rem', { lineHeight: '1.4', letterSpacing: '-0.01em', fontWeight: '500' }],
        body: ['1rem', { lineHeight: '1.6', letterSpacing: '0' }],
        'body-sm': ['0.875rem', { lineHeight: '1.5' }],
        caption: ['0.75rem', { lineHeight: '1.5', letterSpacing: '0.02em' }],
        overline: [
          '0.75rem',
          { lineHeight: '1.5', letterSpacing: '0.08em', textTransform: 'uppercase' },
        ],
      },

      // ── Animations ───────────────────────────────────────────
      keyframes: {
        glow: {
          '0%, 100%': { boxShadow: '0 0 12px rgb(59 130 246 / 0.08)' },
          '50%': { boxShadow: '0 0 24px rgb(59 130 246 / 0.15)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        glow: 'glow 3s ease-in-out infinite',
        float: 'float 4s ease-in-out infinite',
        'fade-in': 'fadeIn 0.5s ease-out',
      },

      // ── Spacing helpers ──────────────────────────────────────
      spacing: {
        '4.5': '1.125rem',
        '18': '4.5rem',
      },
    },
  },

  plugins: [
    require('@tailwindcss/typography'),
    require('daisyui'),
    require('tailwind-fluid-typography'),
    require('tailwindcss-fluid-spacing'),
  ],

  // ── DaisyUI custom themes ──────────────────────────────────
  daisyui: {
    styled: true,
    themes: [
      {
        light: {
          'color-scheme': 'dark',
          '--rounded-box': '0.75rem',
          '--rounded-btn': '999px',
          '--rounded-badge': '999px',
          '--animation-btn': '0.2s',
          '--animation-input': '0.2s',
          '--btn-focus-scale': '0.97',
          '--border-btn': '1px',
          '--tab-border': '1px',
          '--tab-radius': '0.5rem',
          '--p': '0.63 0.17 260',
          '--pc': '0.97 0.003 280',
          '--s': '0.56 0.23 275',
          '--sc': '0.97 0.003 280',
          '--a': '0.72 0.16 75',
          '--ac': '0.97 0.003 280',
          '--n': '0.14 0.005 280',
          '--nc': '0.97 0.003 280',
          '--b1': '0.035 0.002 280',
          '--b2': '0.06 0.003 280',
          '--b3': '0.09 0.004 280',
          '--bc': '0.97 0.003 280',
          '--in': '0.6 0.18 240',
          '--inc': '0.97 0.003 280',
          '--su': '0.65 0.17 165',
          '--suc': '0.97 0.003 280',
          '--wa': '0.72 0.16 75',
          '--wac': '0.97 0.003 280',
          '--er': '0.56 0.24 25',
          '--erc': '0.97 0.003 280',
        },
        dark: {
          'color-scheme': 'dark',
          '--rounded-box': '0.75rem',
          '--rounded-btn': '999px',
          '--rounded-badge': '999px',
          '--animation-btn': '0.2s',
          '--animation-input': '0.2s',
          '--btn-focus-scale': '0.97',
          '--border-btn': '1px',
          '--tab-border': '1px',
          '--tab-radius': '0.5rem',
          '--p': '0.63 0.17 260',
          '--pc': '0.97 0.003 280',
          '--s': '0.56 0.23 275',
          '--sc': '0.97 0.003 280',
          '--a': '0.72 0.16 75',
          '--ac': '0.97 0.003 280',
          '--n': '0.14 0.005 280',
          '--nc': '0.97 0.003 280',
          '--b1': '0.035 0.002 280',
          '--b2': '0.06 0.003 280',
          '--b3': '0.09 0.004 280',
          '--bc': '0.97 0.003 280',
          '--in': '0.6 0.18 240',
          '--inc': '0.97 0.003 280',
          '--su': '0.65 0.17 165',
          '--suc': '0.97 0.003 280',
          '--wa': '0.72 0.16 75',
          '--wac': '0.97 0.003 280',
          '--er': '0.56 0.24 25',
          '--erc': '0.97 0.003 280',
        },
      },
    ],
  },
}
