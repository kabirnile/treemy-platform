/*
 * This is a reimplementation of what exists in our HTML template files
 * already. Once the React tree mounts, this is what gets rendered first, until
 * the app is ready to go.
 */

import {useEffect, useRef, useState} from 'react'
import Svg, {Path} from 'react-native-svg'

import {atoms as a, flattenToCSS} from '#/alf'

const size = 108
const ratio = 40 / 64

export function Splash({
  isReady,
  children,
}: React.PropsWithChildren<{
  isReady: boolean
}>) {
  const [isAnimationComplete, setIsAnimationComplete] = useState(false)
  const splashRef = useRef<HTMLDivElement>(null)

  // hide the static one that's baked into the HTML - gets replaced by our React version below
  useEffect(() => {
    // double rAF ensures that the React version gets painted first
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const splash = document.getElementById('splash')
        if (splash) {
          splash.remove()
        }
      })
    })
  }, [])

  // when ready, we fade/scale out
  useEffect(() => {
    if (!isReady) return

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const node = splashRef.current
    if (!node || reduceMotion) {
      setIsAnimationComplete(true)
      return
    }

    const animation = node.animate(
      [
        {opacity: 1, transform: 'scale(1)'},
        {opacity: 0, transform: 'scale(1.5)'},
      ],
      {
        duration: 300,
        easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        fill: 'forwards',
      },
    )
    animation.onfinish = () => setIsAnimationComplete(true)

    return () => {
      animation.cancel()
    }
  }, [isReady])

  return (
    <>
      {isReady && children}

      {!isAnimationComplete && (
        <div
          ref={splashRef}
          style={flattenToCSS([
            a.fixed,
            a.inset_0,
            a.flex,
            a.align_center,
            a.justify_center,
            // to compensate for the `top: -50px` below
            {transformOrigin: 'center calc(50% - 50px)'},
          ])}>
          <Svg
            fill="none"
            viewBox="0 0 64 40"
            style={[a.relative, {width: size, height: size * ratio, top: -50}]}>
            <Path
              fill="#FFFFFF"
              fillRule="evenodd"
              clipRule="evenodd"
              d="M 2.560 1.950 L 9.328 1.973 Q 16.097 1.996 17.171 2.159 Q 18.245 2.322 19.026 2.560 Q 19.808 2.797 21.077 3.430 Q 22.347 4.063 23.519 4.894 Q 24.691 5.726 35.532 15.202 L 39.023 11.409 Q 42.513 7.614 43.759 6.531 Q 45.005 5.448 46.128 4.751 Q 47.251 4.053 48.374 3.626 Q 49.498 3.199 50.669 3.016 Q 51.841 2.832 56.237 2.860 Q 60.632 2.886 61.440 3.025 L 59.000 4.734 Q 56.559 6.443 55.177 7.637 Q 53.795 8.830 53.160 9.512 Q 52.525 10.195 49.856 13.886 Q 47.187 17.576 45.168 20.105 Q 43.150 22.634 41.880 23.961 Q 40.610 25.287 39.340 26.425 Q 38.071 27.562 36.166 28.929 Q 34.262 30.296 33.041 30.991 Q 31.820 31.687 30.649 32.256 Q 29.476 32.826 27.670 33.527 Q 25.863 34.229 24.154 34.758 Q 22.444 35.287 20.638 35.722 Q 18.831 36.158 16.927 36.507 Q 15.022 36.856 12.825 37.148 Q 10.627 37.440 7.307 37.745 Q 3.987 38.050 3.783 37.988 L 3.836 37.939 Q 3.888 37.890 4.963 37.314 Q 6.038 36.738 9.065 34.843 Q 12.093 32.948 14.876 30.989 Q 17.659 29.031 20.860 26.477 Q 24.061 23.925 25.646 22.559 Q 27.231 21.193 29.368 19.139 L 26.493 18.323 Q 23.617 17.508 21.859 16.831 Q 20.101 16.154 18.440 15.363 Q 16.781 14.572 14.925 13.455 Q 13.069 12.337 11.379 11.050 Q 9.688 9.764 8.351 8.533 Q 7.014 7.302 5.687 5.848 Q 4.359 4.392 2.560 1.950 Z M 43.638 24.730 L 43.772 24.815 Q 43.908 24.901 45.189 25.919 Q 46.470 26.938 48.716 28.919 Q 50.963 30.899 52.100 32.099 Q 53.237 33.300 53.784 33.983 Q 54.330 34.667 54.857 35.498 Q 55.384 36.327 55.651 37.038 L 54.429 37.042 Q 53.209 37.046 51.891 36.949 Q 50.572 36.852 49.693 36.701 Q 48.814 36.550 47.788 36.256 Q 46.763 35.961 45.787 35.575 Q 44.810 35.189 43.638 34.562 Q 42.466 33.935 41.441 33.300 Q 40.415 32.665 37.485 30.546 L 37.467 30.370 L 39.039 29.025 Q 40.610 27.681 42.059 26.242 Q 43.507 24.803 43.638 24.730 Z"
            />
          </Svg>
        </div>
      )}
    </>
  )
}
