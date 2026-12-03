import {tokens} from '@bsky.app/alf'

export * from '@bsky.app/alf/dist/tokens'

export const color = {
  temp_purple: tokens.labelerColor.purple,
  temp_purple_dark: tokens.labelerColor.purple_dark,
} as const

export const gradients = {
  primary: {
    values: [
      [0, '#000000'],
      [0.5, '#141414'],
      [1, '#262626'],
    ],
    hover_value: '#141414',
  },
  sky: {
    values: [
      [0, '#FFFFFF'],
      [1, '#A3A3A3'],
    ],
    hover_value: '#FFFFFF',
  },
  midnight: {
    values: [
      [0, '#000000'],
      [1, '#1A1A1A'],
    ],
    hover_value: '#000000',
  },
  sunrise: {
    values: [
      [0, '#141414'],
      [0.5, '#404040'],
      [1, '#737373'],
    ],
    hover_value: '#404040',
  },
  sunset: {
    values: [
      [0, '#1A1A1A'],
      [0.6, '#404040'],
      [1, '#737373'],
    ],
    hover_value: '#404040',
  },
  summer: {
    values: [
      [0, '#262626'],
      [0.5, '#525252'],
      [1, '#8A8A8A'],
    ],
    hover_value: '#525252',
  },
  nordic: {
    values: [
      [0, '#0A0A0A'],
      [1, '#333333'],
    ],
    hover_value: '#242424',
  },
  bonfire: {
    values: [
      [0, '#0A0A0A'],
      [0.5, '#262626'],
      [1, '#525252'],
    ],
    hover_value: '#262626',
  },
} as const
