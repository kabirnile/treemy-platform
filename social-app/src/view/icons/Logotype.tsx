import {Text, type TextStyle} from 'react-native'
import {type PathProps, type SvgProps} from 'react-native-svg'

import {usePalette} from '#/lib/hooks/usePalette'

const ratio = 18 / 64

export function Logotype({
  fill,
  style,
  ...rest
}: {fill?: PathProps['fill']} & SvgProps) {
  const pal = usePalette('default')
  const size = Number(rest.width || 64)
  const color = typeof fill === 'string' ? fill : pal.text.color
  const fontSize = Math.max(14, Math.round(size * ratio * 0.92))

  return (
    <Text
      accessibilityLabel="Treemy"
      style={[
        {
          color,
          fontSize,
          fontWeight: '800',
          letterSpacing: -0.6,
          lineHeight: fontSize * 1.15,
        },
        style as TextStyle,
      ]}>
      Treemy
    </Text>
  )
}
