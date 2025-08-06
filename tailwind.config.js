module.exports = {
  mode: 'jit',
  content: [
    './src/**/*.{js,jsx,ts,tsx,html}',
  ],
  theme: {
    extend: {
      colors: {
        diactoGold: {
          50: '#fbf7e9',
          100: '#f5ebc6',
          200: '#eedca0',
          300: '#e6cd7a',
          400: '#debb54',
          500: '#bf9649', // Original Diacto Gold
          600: '#a67f3d',
          700: '#8c6832',
          800: '#725126',
          900: '#583b1a',
        },
        universalYellow: {
          50: '#fff9e6',
          100: '#ffeeb3',
          200: '#ffe380',
          300: '#ffd84d',
          400: '#ffcd1a',
          500: '#eeb111', // Original Universal Yellow
          600: '#cc9900',
          700: '#a37a00',
          800: '#7a5c00',
          900: '#523d00',
        }
      }
    }
  },
};