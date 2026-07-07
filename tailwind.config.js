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
      colors: {},

      borderRadius: {
        xs: '4px',
        sm: '6px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '24px',
      },

      transitionDuration: {
        180: '180ms',
        250: '250ms',
        400: '400ms',
      },

      boxShadow: {
        subtle: '0 1px 2px 0 rgb(0 0 0 / 0.03)',
        elevated: '0 4px 16px rgb(0 0 0 / 0.06)',
        glow: '0 0 24px rgb(79 140 255 / 0.15)',
        'glow-lg': '0 0 48px rgb(79 140 255 / 0.15)',
        card: '0 2px 8px rgba(0,0,0,0.18), 0 12px 40px rgba(0,0,0,0.28)',
        'card-hover': '0 8px 24px rgba(0,0,0,0.30), 0 30px 60px rgba(0,0,0,0.35)',
      },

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

      keyframes: {
        glow: {
          '0%, 100%': { boxShadow: '0 0 12px rgb(79 140 255 / 0.08)' },
          '50%': { boxShadow: '0 0 24px rgb(79 140 255 / 0.15)' },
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
        'fade-in': 'fadeIn 400ms ease-out',
      },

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

  daisyui: {
    styled: true,
    themes: [
      'dark',
      'light',
      'aqua',
      'black',
      'bumblebee',
      'cmyk',
      'corporate',
      'cupcake',
      'cyberpunk',
      'dracula',
      'emerald',
      'fantasy',
      'forest',
      'garden',
      'halloween',
      'lofi',
      'luxury',
      'nord',
      'autumn',
      'business',
      'acid',
      'lemonade',
      'night',
      'coffee',
      'winter',
      'dim',
      'sunset',
      'caramellatte',
      'abyss',
      'silk',
      'wireframe',
      'pastel',
      'retro',
      'valentine',
      'synthwave',
    ],
    logs: false,
  },
}
