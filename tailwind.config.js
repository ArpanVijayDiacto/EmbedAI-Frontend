
// const colors = [
//   'slate',
//   'red',
//   'orange',
//   'amber',
//   'yellow',
//   'lime',
//   'green',
//   'emerald',
//   'teal',
//   'cyan',
//   'sky',
//   'blue', // Default color
//   'indigo',
//   'violet',
//   'purple',
//   'fuchsia',
//   'pink',
//   'rose',
// ];

// const shades = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'];

// const generateSafelist = () => {
//   const safelist = [];

//   colors.forEach((color) => {
//     shades.forEach((shade) => {
//       safelist.push(`bg-${color}-${shade}`);
//       safelist.push(`text-${color}-${shade}`);
//       safelist.push(`border-${color}-${shade}`);
//     });
//   });

//   return safelist;
// };

// const generatePatternSafelist = () => {
//   const patterns = [];

//   colors.forEach((color) => {
//     patterns.push({
//       pattern: new RegExp(`from-${color}-(${shades.join('|')})`),
//     });
//     patterns.push({
//       pattern: new RegExp(`to-${color}-(${shades.join('|')})`),
//     });
//   });

//   return patterns;
// };

// const generateHoverSafelist = () => {
//   const hoverPatterns = [];

//   colors.forEach((color) => {
//     shades.forEach((shade) => {
//       if (shade === '400' || shade === '500' || shade === '600' || shade === '700'|| shade === '800'|| shade === '900'  ) {
//         hoverPatterns.push({
//           pattern: new RegExp(`text-${color}-${shade}`),
//           variants: ['hover'],
//         });
//         hoverPatterns.push({
//           pattern: new RegExp(`bg-${color}-${shade}`),
//           variants: ['hover'],
//         });
//         hoverPatterns.push({
//           pattern: new RegExp(`border-${color}-${shade}`),
//           variants: ['hover'],
//         });
//         hoverPatterns.push({
//           pattern: new RegExp(`border-${color}-${shade}`),
//           variants: ['hover'],
//         });
//         hoverPatterns.push({
//           pattern: new RegExp(`border-${color}-${shade}`),
//           variants: ['hover'],
//         });
//         hoverPatterns.push({
//           pattern: new RegExp(`border-${color}-${shade}`),
//           variants: ['hover'],
//         });
//         hoverPatterns.push({
//           pattern: new RegExp(`border-${color}-${shade}`),
//           variants: ['hover'],
//         });
//       }
//     });
//   });

//   return hoverPatterns;
// };

// module.exports = {
//   mode: 'jit',
//   content: [
//     './src/**/*.{js,jsx,ts,tsx,html}',
//   ],
//   theme: {
//     extend: {},
//   },
//   plugins: [],
//   safelist: [
//     ...generateSafelist(),
//     ...generatePatternSafelist(),
//     ...generateHoverSafelist(),
//   ],
// };




const colors = [
  'slate',
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'sky',
  'blue', // Default color
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
  'diactoGold',
  'universalYellow',
];

const shades = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'];

const generateSafelist = () => {
  const safelist = [];

  colors.forEach((color) => {
    shades.forEach((shade) => {
      safelist.push(`bg-${color}-${shade}`);
      safelist.push(`text-${color}-${shade}`);
      safelist.push(`border-${color}-${shade}`);
    });
  });

  return safelist;
};

const generatePatternSafelist = () => {
  const patterns = [];

  colors.forEach((color) => {
    patterns.push({
      pattern: new RegExp(`from-${color}-(${shades.join('|')})`),
    });
    patterns.push({
      pattern: new RegExp(`to-${color}-(${shades.join('|')})`),
    });
  });

  return patterns;
};

const generateHoverSafelist = () => {
  const hoverPatterns = [];

  colors.forEach((color) => {
    shades.forEach((shade) => {
      if (shade === '400' || shade === '500' || shade === '600' || shade === '700'|| shade === '800'|| shade === '900'  ) {
        hoverPatterns.push({
          pattern: new RegExp(`text-${color}-${shade}`),
          variants: ['hover'],
        });
        hoverPatterns.push({
          pattern: new RegExp(`bg-${color}-${shade}`),
          variants: ['hover'],
        });
        hoverPatterns.push({
          pattern: new RegExp(`border-${color}-${shade}`),
          variants: ['hover'],
        });
      }
    });
  });

  return hoverPatterns;
};

const generateRingSafelist = () => {
  const ringPatterns = [];

  colors.forEach((color) => {
    shades.forEach((shade) => {
      ringPatterns.push({
        pattern: new RegExp(`ring-${color}-${shade}`),
        variants: ['focus'], // You can also add other variants like 'hover' if needed
      });
    });
  });

  return ringPatterns;
};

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
  plugins: [],
  safelist: [
    ...generateSafelist(),
    ...generatePatternSafelist(),
    ...generateHoverSafelist(),
    ...generateRingSafelist(),
  ],
};
