/**
 * Color themes for the Invite Friends share sheet (APP-2142).
 *
 * Each theme has a light + dark pair. The QR halo / card border use the
 * matching primary color; the QR data uses qrPrimary; the avatar handle text
 * follows handleColor.
 */
export type InviteThemeKey =
  'dawn' | 'sunlight' | 'day' | 'dusk' | 'twilight' | 'night'

export type InviteThemeVariant = {
  /** QR data + eye color */
  qrPrimary: string
  /** Card top-to-bottom gradient start (top) */
  gradientFrom: string
  /** Card top-to-bottom gradient end (bottom) */
  gradientTo: string
  /** Card drop-shadow color (opaque hex; opacity handled separately) */
  shadowColor: string
  /** Handle label rendered under the QR (typically white) */
  handleColor: string
}

export type InviteTheme = {
  key: InviteThemeKey
  /** Color shown in the theme picker dot */
  swatch: string
  light: InviteThemeVariant
  dark: InviteThemeVariant
}

export const INVITE_THEME_KEYS: readonly InviteThemeKey[] = [
  'dawn',
  'sunlight',
  'day',
  'dusk',
  'twilight',
  'night',
] as const

export const INVITE_THEMES: Record<InviteThemeKey, InviteTheme> = {
  dawn: {
    key: 'dawn',
    swatch: '#ff6dbe',
    light: {
      qrPrimary: '#ff6dbe',
      gradientFrom: '#a8ccff',
      gradientTo: '#ff6dbe',
      shadowColor: '#ff6dbe',
      handleColor: '#ffffff',
    },
    dark: {
      qrPrimary: '#ff6dbe',
      gradientFrom: '#a8ccff',
      gradientTo: '#ff6dbe',
      shadowColor: '#ff6dbe',
      handleColor: '#ffffff',
    },
  },
  sunlight: {
    key: 'sunlight',
    swatch: '#ff8159',
    light: {
      qrPrimary: '#ff8159',
      gradientFrom: '#ffc785',
      gradientTo: '#ff8159',
      shadowColor: '#ff8159',
      handleColor: '#ffffff',
    },
    dark: {
      qrPrimary: '#ff8159',
      gradientFrom: '#ffc785',
      gradientTo: '#ff8159',
      shadowColor: '#ff8159',
      handleColor: '#ffffff',
    },
  },
  day: {
    key: 'day',
    swatch: '#FFFFFF',
    light: {
      qrPrimary: '#000000',
      gradientFrom: '#171717',
      gradientTo: '#000000',
      shadowColor: '#000000',
      handleColor: '#ffffff',
    },
    dark: {
      qrPrimary: '#000000',
      gradientFrom: '#262626',
      gradientTo: '#000000',
      shadowColor: '#000000',
      handleColor: '#ffffff',
    },
  },
  dusk: {
    key: 'dusk',
    swatch: '#A3A3A3',
    light: {
      qrPrimary: '#171717',
      gradientFrom: '#404040',
      gradientTo: '#141414',
      shadowColor: '#141414',
      handleColor: '#ffffff',
    },
    dark: {
      qrPrimary: '#171717',
      gradientFrom: '#404040',
      gradientTo: '#141414',
      shadowColor: '#141414',
      handleColor: '#ffffff',
    },
  },
  twilight: {
    key: 'twilight',
    swatch: '#525252',
    light: {
      qrPrimary: '#000000',
      gradientFrom: '#525252',
      gradientTo: '#171717',
      shadowColor: '#171717',
      handleColor: '#ffffff',
    },
    dark: {
      qrPrimary: '#000000',
      gradientFrom: '#525252',
      gradientTo: '#171717',
      shadowColor: '#171717',
      handleColor: '#ffffff',
    },
  },
  night: {
    key: 'night',
    swatch: '#000000',
    light: {
      qrPrimary: '#000000',
      gradientFrom: '#0A0A0A',
      gradientTo: '#000000',
      shadowColor: '#000000',
      handleColor: '#ffffff',
    },
    dark: {
      qrPrimary: '#000000',
      gradientFrom: '#0A0A0A',
      gradientTo: '#000000',
      shadowColor: '#000000',
      handleColor: '#ffffff',
    },
  },
}

export function getInviteTheme(key: InviteThemeKey): InviteTheme {
  return INVITE_THEMES[key] ?? INVITE_THEMES.day
}
