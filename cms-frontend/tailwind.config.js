/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        terminal: {
          bg:      '#f9f8f5',
          surface: '#ffffff',
          muted:   '#f3f1ec',
          border:  '#e8e4da',
          text:    '#1c1917',
          dim:     '#78716c',
          green:   '#16653a',
          cyan:    '#0e6674',
          amber:   '#92540a',
          red:     '#b91c1c',
          blue:    '#1e4fa8',
          purple:  '#6d28d9',
        }
      },
      fontFamily: {
        mono:    ['JetBrains Mono', 'monospace'],
        sans:    ['Plus Jakarta Sans', 'sans-serif'],
        display: ['Lora', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
