export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        burgundy: { DEFAULT: '#5C1628', light: '#7A1F37', dark: '#420E1B' },
        wine: { DEFAULT: '#2D0914', deep: '#1E060D', muted: '#4A1826' },
        magenta: { DEFAULT: '#9E1F54', bright: '#B82864', soft: '#C95A87' },
        gold: { DEFAULT: '#C69B4B', light: '#DFBE7D', dark: '#9C762F' },
        ivory: { DEFAULT: '#FBF7F0', warm: '#F3EAE0', paper: '#EDE0D1' },
        charcoal: '#242328',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
