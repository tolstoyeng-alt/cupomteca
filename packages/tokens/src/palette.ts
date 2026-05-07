export const palette = {
  obsidian: {
    50: '#f5f5f0',
    100: '#e8e8e0',
    200: '#c8c8b8',
    300: '#a0a090',
    400: '#787868',
    500: '#505040',
    600: '#383830',
    700: '#282820',
    800: '#181810',
    900: '#0c0c08',
    950: '#060604',
  },
  champagne: 'oklch(0.84 0.07 85)',
  white: '#ffffff',
  black: '#000000',
  error: 'oklch(0.62 0.22 25)',
  success: 'oklch(0.72 0.18 145)',
  warning: 'oklch(0.85 0.18 85)',
} as const

export type Palette = typeof palette
