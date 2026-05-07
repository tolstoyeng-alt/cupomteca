export const fonts = {
  display: 'SpaceGrotesk',
  body: 'Inter',
  mono: 'JetBrainsMono',
  serif: 'CormorantGaramond',
} as const

export const fontSizes = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
} as const

export type Fonts = typeof fonts
export type FontSizes = typeof fontSizes
