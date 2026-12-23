tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        display: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace']
      },
      colors: {
        bone: '#FAFAFA',
        surface: '#FFFFFF',
        ink: '#18181B',
        muted: '#52525B',
        subtle: '#71717A',
        rule: '#E4E4E7',
        teal: { DEFAULT: '#18181B', 800: '#09090B', 50: '#F4F4F5', 100: '#E4E4E7' }
      }
    }
  }
};
