import { createTheme, type CSSVariablesResolver } from '@mantine/core'

const fontFamily = '"DM Sans Variable", system-ui, sans-serif'

export const theme = createTheme({
  primaryColor: 'indigo',
  primaryShade: 7,
  colors: {
    indigo: [
      '#f2f1ff',
      '#e6e3ff',
      '#cbc6ff',
      '#aca4fc',
      '#8b80f2',
      '#7062e5',
      '#5749d6',
      '#4338ca',
      '#382eab',
      '#2b2387',
    ],
  },
  other: { lime: '#D9F94A', ink: '#17172B', cloud: '#F8F9FC' },
  defaultRadius: 'md',
  fontFamily,
  headings: { fontFamily },
  cursorType: 'pointer',
})

export const cssVariablesResolver: CSSVariablesResolver = (theme) => ({
  variables: {
    '--rtqs-ink': theme.other.ink,
    '--rtqs-lime': theme.other.lime,
    '--rtqs-cloud': theme.other.cloud,
  },
  light: {},
  dark: {},
})
