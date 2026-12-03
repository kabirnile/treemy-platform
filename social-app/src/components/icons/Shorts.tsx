import Svg, {Path} from 'react-native-svg'

import {type Props, useCommonSVGProps} from '#/components/icons/common'

/**
 * Outlined Shorts reel icon for inactive navigation slots.
 */
export function ShortsIcon(props: Props) {
  const {fill, width, height, style, ...rest} = useCommonSVGProps(props)
  return (
    <Svg
      fill="none"
      {...rest}
      viewBox="0 0 24 24"
      width={width}
      height={height}
      style={style}>
      <Path
        fill={fill}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7 2.75A3.25 3.25 0 0 0 3.75 6v12A3.25 3.25 0 0 0 7 21.25h10A3.25 3.25 0 0 0 20.25 18V6A3.25 3.25 0 0 0 17 2.75H7Zm-1.75 3.25c0-.966.784-1.75 1.75-1.75h10c.966 0 1.75.784 1.75 1.75v12c0 .966-.784 1.75-1.75 1.75H7A1.75 1.75 0 0 1 5.25 18V6Zm4.97 2.68a.85.85 0 0 1 .877.044l5 3.18a.85.85 0 0 1 0 1.434l-5 3.18A.85.85 0 0 1 9.8 15.8V9.4a.85.85 0 0 1 .42-.72Zm1.08 2.095v3.65L14.17 12.6l-2.87-1.825Z"
      />
    </Svg>
  )
}

/**
 * Filled Shorts reel icon for active navigation slots.
 */
export function ShortsFilledIcon(props: Props) {
  const {fill, width, height, style, ...rest} = useCommonSVGProps(props)
  return (
    <Svg
      fill="none"
      {...rest}
      viewBox="0 0 24 24"
      width={width}
      height={height}
      style={style}>
      <Path
        fill={fill}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7 2.5A3.5 3.5 0 0 0 3.5 6v12A3.5 3.5 0 0 0 7 21.5h10a3.5 3.5 0 0 0 3.5-3.5V6A3.5 3.5 0 0 0 17 2.5H7Zm3.22 6.08a.9.9 0 0 1 .93.047l4.9 3.15a.9.9 0 0 1 0 1.514l-4.9 3.15a.9.9 0 0 1-1.387-.757v-6.3a.9.9 0 0 1 .457-.804Z"
      />
    </Svg>
  )
}
