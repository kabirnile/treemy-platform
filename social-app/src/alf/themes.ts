import {createTheme, type Palette} from '@bsky.app/alf'

const STATIC_VALUES = {
  white: '#FFFFFF',
  black: '#000000',
  pink: '#EC4899',
  yellow: '#FFC404',
  like: '#EC4899',
}

export const TREEMY_LIGHT_PALETTE: Palette = {
  ...STATIC_VALUES,

  contrast_0: '#FFFFFF',
  contrast_25: '#FAFAFA',
  contrast_50: '#F5F5F5',
  contrast_100: '#E5E5E5',
  contrast_200: '#D4D4D4',
  contrast_300: '#B8B8B8',
  contrast_400: '#949494',
  contrast_500: '#737373',
  contrast_600: '#595959',
  contrast_700: '#454545',
  contrast_800: '#2E2E2E',
  contrast_900: '#1F1F1F',
  contrast_950: '#141414',
  contrast_975: '#0A0A0A',
  contrast_1000: '#000000',

  primary_25: '#FAFAFA',
  primary_50: '#F5F5F5',
  primary_100: '#E5E5E5',
  primary_200: '#A3A3A3',
  primary_300: '#737373',
  primary_400: '#404040',
  primary_500: '#000000',
  primary_600: '#262626',
  primary_700: '#171717',
  primary_800: '#121212',
  primary_900: '#0A0A0A',
  primary_950: '#050505',
  primary_975: '#000000',

  positive_25: '#ECFEF5',
  positive_50: '#D3FDE8',
  positive_100: '#A3FACF',
  positive_200: '#6AF6B0',
  positive_300: '#2CF28F',
  positive_400: '#0DD370',
  positive_500: '#09B35E',
  positive_600: '#04904A',
  positive_700: '#036D38',
  positive_800: '#04522B',
  positive_900: '#033F21',
  positive_950: '#032A17',
  positive_975: '#021D0F',

  negative_25: '#FFF5F7',
  negative_50: '#FEE7EC',
  negative_100: '#FDD3DD',
  negative_200: '#FBBBCA',
  negative_300: '#F891A9',
  negative_400: '#F65A7F',
  negative_500: '#E91646',
  negative_600: '#CA123D',
  negative_700: '#A71134',
  negative_800: '#7F0B26',
  negative_900: '#5F071C',
  negative_950: '#430413',
  negative_975: '#30030D',
}

export const TREEMY_DARK_PALETTE: Palette = {
  ...STATIC_VALUES,

  contrast_0: '#000000',
  contrast_25: '#0A0A0A',
  contrast_50: '#141414',
  contrast_100: '#242424',
  contrast_200: '#333333',
  contrast_300: '#4D4D4D',
  contrast_400: '#6B6B6B',
  contrast_500: '#8A8A8A',
  contrast_600: '#A3A3A3',
  contrast_700: '#BFBFBF',
  contrast_800: '#D9D9D9',
  contrast_900: '#EDEDED',
  contrast_950: '#F5F5F5',
  contrast_975: '#FAFAFA',
  contrast_1000: '#FFFFFF',

  primary_25: '#0A0A0A',
  primary_50: '#141414',
  primary_100: '#242424',
  primary_200: '#737373',
  primary_300: '#A3A3A3',
  primary_400: '#D4D4D4',
  primary_500: '#FFFFFF',
  primary_600: '#E5E5E5',
  primary_700: '#D4D4D4',
  primary_800: '#B8B8B8',
  primary_900: '#A3A3A3',
  primary_950: '#8A8A8A',
  primary_975: '#737373',

  positive_25: '#021D0F',
  positive_50: '#032A17',
  positive_100: '#033F21',
  positive_200: '#04522B',
  positive_300: '#036D38',
  positive_400: '#04904A',
  positive_500: '#09B35E',
  positive_600: '#22C55E',
  positive_700: '#4ADE80',
  positive_800: '#86EFAC',
  positive_900: '#BBF7D0',
  positive_950: '#DCFCE7',
  positive_975: '#F0FDF4',

  negative_25: '#30030D',
  negative_50: '#430413',
  negative_100: '#5F071C',
  negative_200: '#7F0B26',
  negative_300: '#A71134',
  negative_400: '#CA123D',
  negative_500: '#E91646',
  negative_600: '#F65A7F',
  negative_700: '#F891A9',
  negative_800: '#FBBBCA',
  negative_900: '#FDD3DD',
  negative_950: '#FEE7EC',
  negative_975: '#FFF5F7',
}

const lightTheme = createTheme({
  scheme: 'light',
  name: 'light',
  palette: TREEMY_LIGHT_PALETTE,
})

const darkTheme = createTheme({
  scheme: 'dark',
  name: 'dark',
  palette: TREEMY_DARK_PALETTE,
  options: {
    shadowOpacity: 0.65,
  },
})

// Both dark and dim map cleanly to pure #000000 OLED monochrome
const dimTheme = createTheme({
  scheme: 'dark',
  name: 'dim',
  palette: TREEMY_DARK_PALETTE,
  options: {
    shadowOpacity: 0.65,
  },
})

export const themes = {
  lightPalette: lightTheme.palette,
  darkPalette: darkTheme.palette,
  dimPalette: dimTheme.palette,
  light: lightTheme,
  dark: darkTheme,
  dim: dimTheme,
}

/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const lightPalette = themes.lightPalette
/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const darkPalette = themes.darkPalette
/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const dimPalette = themes.dimPalette
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const light = themes.light
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const dark = themes.dark
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const dim = themes.dim
