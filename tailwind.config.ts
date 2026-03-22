import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0F0F0F',
          secondary: '#1A1A1A',
          tertiary: '#242424',
        },
        border: {
          default: 'rgba(255,255,255,0.08)',
          hover: 'rgba(255,255,255,0.15)',
          strong: 'rgba(255,255,255,0.25)',
        },
        text: {
          primary: '#F5F5F5',
          secondary: '#999999',
          tertiary: '#666666',
        },
        accent: {
          primary: '#E8E8E8',
          success: '#4CAF7D',
          warning: '#E8A33A',
          danger: '#E05C5C',
          info: '#5B9BD5',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '8px',
        lg: '12px',
        xl: '16px',
      },
    },
  },
  plugins: [],
}

export default config
