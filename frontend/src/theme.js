import { createTheme, defaultVariantColorsResolver, lighten, rgba } from '@mantine/core'

const COLORS = {
  bg: '#0E0F13',
  surface: '#17191F',
  surfaceAlt: '#14161B',
  border: '#23262E',
  chip: '#2A2E37',
  borderField: '#3A3E48',
  borderStrong: '#4A4E58',
  text: '#F2F3F5',
  textSoft: '#C9CBD1',
  muted: '#A1A3AB',
  placeholder: '#6B6F79',
  accent: '#C6F432',
  accentHover: '#E3FF8A',
  success: '#4ADE80',
  warning: '#FACC15',
  danger: '#F87171',
  info: '#7DD3FC',
  neutral: '#B4B7BF',
}

const TOKENS = {
  lime: COLORS.accent,
  green: COLORS.success,
  yellow: COLORS.warning,
  red: COLORS.danger,
  blue: COLORS.info,
  gray: COLORS.neutral,
}

const cssName = (name) => `--${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`

function variantColorResolver(input) {
  const token = TOKENS[(input.color || input.theme.primaryColor).split('.')[0]]
  if (!token) return defaultVariantColorsResolver(input)

  if (input.variant === 'filled') {
    return { background: token, hover: lighten(token, 0.3), color: COLORS.bg, border: '1px solid transparent' }
  }
  if (input.variant === 'light') {
    return { background: rgba(token, 0.12), hover: rgba(token, 0.18), color: token, border: `1px solid ${rgba(token, 0.35)}` }
  }
  if (input.variant === 'outline') {
    return { background: 'transparent', hover: rgba(token, 0.08), color: token, border: `1px solid ${rgba(token, 0.4)}` }
  }
  return defaultVariantColorsResolver(input)
}

export const theme = createTheme({
  primaryColor: 'lime',
  primaryShade: 6,
  autoContrast: true,
  white: COLORS.text,
  black: COLORS.bg,
  fontFamily: 'Inter, system-ui, sans-serif',
  headings: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: '700',
    sizes: {
      h1: { fontSize: '36px', lineHeight: '1.1' },
      h2: { fontSize: '22px', lineHeight: '1.3', fontWeight: '600' },
      h3: { fontSize: '22px', lineHeight: '1.3', fontWeight: '600' },
    },
  },
  breakpoints: { xs: '36em', sm: '51.25em', md: '62em', lg: '75em', xl: '88em' },
  defaultRadius: 'md',
  radius: { xs: '6px', sm: '8px', md: '12px', lg: '16px', xl: '20px' },
  colors: {
    lime: ['#F8FEE6', '#EFFCC7', '#E3FA9C', '#D8F873', '#CFF655', '#C9F541', COLORS.accent, '#AEDB1F', '#97C10F', '#7DA300'],
    dark: [
      COLORS.text, COLORS.textSoft, COLORS.muted, COLORS.placeholder, COLORS.border,
      COLORS.chip, COLORS.surface, COLORS.bg, '#0B0C0F', '#08090B',
    ],
  },
  variantColorResolver,
  components: {
    Button: { defaultProps: { variant: 'filled', radius: 999 } },
    Badge: { defaultProps: { variant: 'light', radius: 999 } },
    NavLink: { defaultProps: { variant: 'light' } },
    Alert: { defaultProps: { variant: 'light', radius: 14 } },
    Paper: { defaultProps: { radius: 'xl' } },
    Modal: { defaultProps: { radius: 24, padding: 32, centered: true, closeButtonProps: { 'aria-label': 'Chiudi' } } },
    Table: { defaultProps: { verticalSpacing: 14, horizontalSpacing: 'md' } },
  },
})

export function cssVariablesResolver() {
  return {
    variables: Object.fromEntries(Object.entries(COLORS).map(([name, value]) => [cssName(name), value])),
    light: {},
    dark: {
      '--mantine-color-body': COLORS.bg,
      '--mantine-color-text': COLORS.text,
      '--mantine-color-dimmed': COLORS.muted,
      '--mantine-color-placeholder': COLORS.placeholder,
      '--mantine-color-anchor': COLORS.accent,
      '--mantine-color-error': COLORS.danger,
      '--mantine-color-default': 'transparent',
      '--mantine-color-default-hover': COLORS.border,
      '--mantine-color-default-color': COLORS.text,
      '--mantine-color-default-border': COLORS.borderField,
    },
  }
}
