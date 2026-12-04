/**
 * Centralized Design System Tokens for FastTrack Punjab
 * Single source of truth shared between NativeWind/Tailwind and programmatic styles.
 * Changing a token here updates all shared components consistently across Android, iOS, and Web.
 */

export const colors = {
  primary: {
    DEFAULT: '#1E3A8A', // Deep Government Enterprise Blue
    hover: '#1E40AF',
    active: '#172554',
    soft: '#EFF6FF',
    border: '#BFDBFE',
    foreground: '#FFFFFF',
  },
  secondary: {
    DEFAULT: '#334155', // Slate Enterprise
    hover: '#1E293B',
    soft: '#F1F5F9',
    border: '#CBD5E1',
    foreground: '#FFFFFF',
  },
  success: {
    DEFAULT: '#15803D',
    soft: '#DCFCE7',
    border: '#BBF7D0',
    foreground: '#FFFFFF',
  },
  warning: {
    DEFAULT: '#B45309',
    soft: '#FEF3C7',
    border: '#FDE68A',
    foreground: '#FFFFFF',
  },
  danger: {
    DEFAULT: '#B91C1C',
    soft: '#FEE2E2',
    border: '#FECACA',
    foreground: '#FFFFFF',
  },
  background: '#F8FAFC', // Very light grey application background
  surface: '#FFFFFF',    // White cards & modals
  surfaceAlt: '#F1F5F9', // Subtle table header / secondary surface
  text: '#0F172A',       // Primary ink
  mutedText: '#64748B',  // Secondary / helper text
  border: '#E2E8F0',     // Subtle hairline border
} as const;

export const typography = {
  fontFamily: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semibold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
    webStack: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  fontSize: {
    xs: 12,
    sm: 14,
    base: 15,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
  },
  fontWeight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  lineHeight: {
    xs: 16,
    sm: 20,
    base: 22,
    md: 24,
    lg: 26,
    xl: 28,
    '2xl': 32,
    '3xl': 38,
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  component: {
    cardPadding: 16,
    cardGap: 12,
    sectionGap: 20,
    screenPaddingMobile: 16,
    screenPaddingDesktop: 24,
    formFieldGap: 16,
  },
} as const;

export const borderRadius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  full: 9999,
} as const;

export const shadows = {
  sm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  lg: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 6,
  },
} as const;

export const componentSizes = {
  button: {
    sm: { height: 36, paddingHorizontal: 12, fontSize: 13 },
    md: { height: 44, paddingHorizontal: 16, fontSize: 15 },
    lg: { height: 50, paddingHorizontal: 20, fontSize: 16 },
  },
  input: {
    sm: { height: 40, paddingHorizontal: 12, fontSize: 14 },
    md: { height: 46, paddingHorizontal: 14, fontSize: 15 },
    lg: { height: 52, paddingHorizontal: 16, fontSize: 16 },
  },
  icon: {
    xs: 14,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
  },
} as const;

export const breakpoints = {
  mobile: 0,
  tablet: 768,
  desktop: 1024,
  wide: 1280,
} as const;

export const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  componentSizes,
  breakpoints,
} as const;

export type AppTheme = typeof theme;
