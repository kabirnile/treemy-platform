import {useCallback, useEffect, useRef, useState} from 'react'
import {ActivityIndicator, Pressable, View} from 'react-native'
import {useIsFocused} from '@react-navigation/native'
import {type NativeStackScreenProps} from '@react-navigation/native-stack'
import {LinearGradient} from 'expo-linear-gradient'
import type HlsTypes from 'hls.js'
import {Trans, useLingui} from '@lingui/react/macro'

import {type CommonNavigatorParams} from '#/lib/routes/types'
import {shareUrl} from '#/lib/sharing'
import {atoms as a, useBreakpoints} from '#/alf'
import {Button, ButtonText} from '#/components/Button'
import {ArrowShareRight_Stroke2_Corner2_Rounded as ShareIcon} from '#/components/icons/ArrowShareRight'
import {
  Bookmark_Filled_Corner0_Rounded as BookmarkFilledIcon,
  Bookmark_Stroke2_Corner0_Rounded as BookmarkIcon,
} from '#/components/icons/Bookmark'
import {
  ChevronBottom_Stroke2_Corner0_Rounded as ChevronDownIcon,
  ChevronTop_Stroke2_Corner0_Rounded as ChevronUpIcon,
} from '#/components/icons/Chevron'
import {
  Heart2_Filled_Stroke2_Corner0_Rounded as HeartFilledIcon,
  Heart2_Stroke2_Corner0_Rounded as HeartIcon,
} from '#/components/icons/Heart2'
import {Mute_Stroke2_Corner0_Rounded as MuteIcon} from '#/components/icons/Mute'
import {Play_Filled_Corner2_Rounded as PlayIcon} from '#/components/icons/Play'
import {SpeakerVolumeFull_Stroke2_Corner0_Rounded as VolumeIcon} from '#/components/icons/SpeakerVolumeFull'
import * as Layout from '#/components/Layout'
import {loadHls} from '#/components/Post/Embed/VideoEmbed/VideoEmbedInner/loadHls'
import {Text} from '#/components/Typography'
import {UserAvatar} from '#/view/com/util/UserAvatar'
import {fetchShortsFeed, type ShortVideoItem} from './shortsApi'
import {formatShortCount, useShortsStorage} from './useShortsStorage'

type Props = NativeStackScreenProps<CommonNavigatorParams, 'Shorts'>

function ShortReelWeb({
  item,
  isActive,
  isFocused,
  isMuted,
  isLiked,
  isSaved,
  onToggleMute,
  onToggleLike,
  onDoubleTapLike,
  onToggleSave,
  onShare,
}: {
  item: ShortVideoItem
  isActive: boolean
  isFocused: boolean
  isMuted: boolean
  isLiked: boolean
  isSaved: boolean
  onToggleMute: () => void
  onToggleLike: () => void
  onDoubleTapLike: () => void
  onToggleSave: () => void
  onShare: () => void
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const hlsRef = useRef<HlsTypes | null>(null)
  const lastTapRef = useRef<number>(0)
  const singleTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [showHeartPulse, setShowHeartPulse] = useState(false)
  const {t: l} = useLingui()

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    let cancelled = false

    const setup = async () => {
      try {
        const Hls = await loadHls()
        if (cancelled) return
        if (Hls.isSupported()) {
          const hls = new Hls({
            autoStartLoad: true,
            startLevel: -1,
            maxMaxBufferLength: 30,
          })
          hlsRef.current = hls
          hls.loadSource(item.playlist)
          hls.attachMedia(video)
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = item.playlist
        }
      } catch {
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = item.playlist
        }
      }
    }

    void setup()

    return () => {
      cancelled = true
      if (hlsRef.current) {
        hlsRef.current.destroy()
        hlsRef.current = null
      }
    }
  }, [item.playlist])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = isMuted
  }, [isMuted])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (isActive && isFocused) {
      setIsPaused(false)
      void video.play().catch(() => {
        video.muted = true
        void video.play().catch(() => {})
      })
    } else {
      video.pause()
    }
  }, [isActive, isFocused])

  const handleTap = () => {
    const now = Date.now()
    if (now - lastTapRef.current < 260) {
      if (singleTapTimerRef.current) {
        clearTimeout(singleTapTimerRef.current)
        singleTapTimerRef.current = null
      }
      lastTapRef.current = 0
      onDoubleTapLike()
      setShowHeartPulse(true)
      setTimeout(() => setShowHeartPulse(false), 650)
      return
    }
    lastTapRef.current = now
    singleTapTimerRef.current = setTimeout(() => {
      const video = videoRef.current
      if (!video) return
      if (video.paused) {
        void video.play().catch(() => {})
        setIsPaused(false)
      } else {
        video.pause()
        setIsPaused(true)
      }
    }, 270)
  }

  const displayedLikes = item.likeCount + (isLiked ? 1 : 0)

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        scrollSnapAlign: 'start',
        scrollSnapStop: 'always',
        backgroundColor: '#000000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}>
      <video
        ref={videoRef}
        poster={item.thumbnail}
        playsInline
        loop
        muted={isMuted}
        preload={isActive ? 'auto' : 'metadata'}
        onClick={handleTap}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          backgroundColor: '#000000',
          cursor: 'pointer',
        }}
      />

      {isPaused && (
        <div
          onClick={handleTap}
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: 34,
              backgroundColor: 'rgba(0,0,0,0.6)',
              border: '1px solid rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <PlayIcon width={30} fill="#FFFFFF" />
          </div>
        </div>
      )}

      {showHeartPulse && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}>
          <HeartFilledIcon width={84} fill="#FFFFFF" />
        </div>
      )}

      {/* Bottom readability vignette */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.92)']}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 220,
          pointerEvents: 'none',
        }}
      />

      {/* Bottom-left Creator Metadata */}
      <View
        style={[
          a.absolute,
          {left: 16, right: 80, bottom: 24, pointerEvents: 'none'},
          a.gap_xs,
        ]}>
        <View style={[a.flex_row, a.align_center, a.gap_sm]}>
          <UserAvatar size={36} avatar={item.author.avatar} type="user" />
          <View style={a.flex_1}>
            <Text
              numberOfLines={1}
              style={[a.text_md, a.font_bold, {color: '#FFFFFF'}]}>
              {item.author.displayName}
            </Text>
            <Text
              numberOfLines={1}
              style={[a.text_sm, {color: 'rgba(255,255,255,0.75)'}]}>
              @{item.author.handle}
            </Text>
          </View>
        </View>
        {item.text ? (
          <Text
            numberOfLines={3}
            style={[
              a.text_sm,
              a.leading_snug,
              {color: '#FFFFFF', textShadowColor: 'rgba(0,0,0,0.8)'},
            ]}>
            {item.text}
          </Text>
        ) : null}
      </View>

      {/* Right-side Floating Action Rail */}
      <View
        style={[
          a.absolute,
          {right: 14, bottom: 24},
          a.align_center,
          a.gap_lg,
        ]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={l`Like video`}
          onPress={onToggleLike}
          style={[a.align_center, a.gap_2xs]}>
          <View
            style={{
              width: 46,
              height: 46,
              borderRadius: 23,
              backgroundColor: 'rgba(20,20,20,0.75)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.16)',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {isLiked ? (
              <HeartFilledIcon width={24} fill="#EC4899" />
            ) : (
              <HeartIcon width={24} fill="#FFFFFF" />
            )}
          </View>
          <Text style={[a.text_xs, a.font_semi_bold, {color: '#FFFFFF'}]}>
            {formatShortCount(displayedLikes)}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={l`Save video`}
          onPress={onToggleSave}
          style={[a.align_center, a.gap_2xs]}>
          <View
            style={{
              width: 46,
              height: 46,
              borderRadius: 23,
              backgroundColor: 'rgba(20,20,20,0.75)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.16)',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {isSaved ? (
              <BookmarkFilledIcon width={22} fill="#FFFFFF" />
            ) : (
              <BookmarkIcon width={22} fill="#FFFFFF" />
            )}
          </View>
          <Text style={[a.text_xs, a.font_semi_bold, {color: '#FFFFFF'}]}>
            {isSaved ? <Trans>Saved</Trans> : <Trans>Save</Trans>}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={l`Share video`}
          onPress={onShare}
          style={[a.align_center, a.gap_2xs]}>
          <View
            style={{
              width: 46,
              height: 46,
              borderRadius: 23,
              backgroundColor: 'rgba(20,20,20,0.75)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.16)',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <ShareIcon width={22} fill="#FFFFFF" />
          </View>
          <Text style={[a.text_xs, a.font_semi_bold, {color: '#FFFFFF'}]}>
            <Trans>Share</Trans>
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isMuted ? l`Unmute video` : l`Mute video`}
          onPress={onToggleMute}
          style={[a.align_center, a.gap_2xs]}>
          <View
            style={{
              width: 46,
              height: 46,
              borderRadius: 23,
              backgroundColor: 'rgba(20,20,20,0.75)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.16)',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {isMuted ? (
              <MuteIcon width={22} fill="#FFFFFF" />
            ) : (
              <VolumeIcon width={22} fill="#FFFFFF" />
            )}
          </View>
          <Text style={[a.text_xs, a.font_semi_bold, {color: '#FFFFFF'}]}>
            {isMuted ? <Trans>Muted</Trans> : <Trans>Sound</Trans>}
          </Text>
        </Pressable>
      </View>
    </div>
  )
}

export function ShortsScreen(_props: Props) {
  const {t: l} = useLingui()
  const {gtMobile} = useBreakpoints()
  const isFocused = useIsFocused()
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const loadingMoreRef = useRef(false)

  const [items, setItems] = useState<ShortVideoItem[]>([])
  const [cursor, setCursor] = useState<string | undefined>(undefined)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isMuted, setIsMuted] = useState(true)
  const {likedUris, savedUris, toggleLike, markLiked, toggleSave} =
    useShortsStorage()

  const loadInitial = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const page = await fetchShortsFeed()
      setItems(page.items)
      setCursor(page.cursor)
      setActiveIndex(0)
    } catch (e: any) {
      setError(e?.message || 'Unable to load Shorts feed')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadInitial()
  }, [loadInitial])

  const loadMore = useCallback(async () => {
    if (loadingMoreRef.current || !cursor) return
    loadingMoreRef.current = true
    try {
      const page = await fetchShortsFeed(cursor)
      setItems(prev => {
        const seen = new Set(prev.map(p => p.uri))
        const added = page.items.filter(p => !seen.has(p.uri))
        return [...prev, ...added]
      })
      setCursor(page.cursor)
    } catch {} finally {
      loadingMoreRef.current = false
    }
  }, [cursor])

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current
    if (!el || el.clientHeight === 0) return
    const nextIdx = Math.round(el.scrollTop / el.clientHeight)
    if (nextIdx !== activeIndex && nextIdx >= 0 && nextIdx < items.length) {
      setActiveIndex(nextIdx)
    }
    if (items.length - nextIdx <= 4) {
      void loadMore()
    }
  }, [activeIndex, items.length, loadMore])

  const stepToIndex = useCallback(
    (delta: number) => {
      const el = scrollContainerRef.current
      if (!el) return
      const target = Math.max(0, Math.min(items.length - 1, activeIndex + delta))
      el.scrollTo({top: target * el.clientHeight, behavior: 'smooth'})
    },
    [activeIndex, items.length],
  )

  return (
    <Layout.Screen style={{backgroundColor: '#000000', flex: 1}}>
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: gtMobile ? '100vh' : 'calc(100dvh - 54px)',
          backgroundColor: '#000000',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
        }}>
        {/* Top Floating Header */}
        <View
          style={[
            a.absolute,
            {top: 16, left: 20, zIndex: 20, pointerEvents: 'none'},
            a.flex_row,
            a.align_center,
            a.gap_xs,
          ]}>
          <Text
            style={[
              a.text_lg,
              a.font_bold,
              {color: '#FFFFFF', letterSpacing: -0.3},
            ]}>
            <Trans>Shorts</Trans>
          </Text>
        </View>

        {isLoading ? (
          <View style={[a.flex_1, a.justify_center, a.align_center, a.gap_md]}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <Text style={[a.text_sm, {color: '#A3A3A3'}]}>
              <Trans>Loading Shorts…</Trans>
            </Text>
          </View>
        ) : error && items.length === 0 ? (
          <View
            style={[
              a.flex_1,
              a.justify_center,
              a.align_center,
              a.gap_md,
              a.px_xl,
            ]}>
            <Text style={[a.text_md, a.text_center, {color: '#FFFFFF'}]}>
              <Trans>Could not load Shorts right now.</Trans>
            </Text>
            <Button
              label={l`Retry`}
              color="primary"
              size="medium"
              onPress={() => void loadInitial()}>
              <ButtonText>
                <Trans>Retry</Trans>
              </ButtonText>
            </Button>
          </View>
        ) : (
          <>
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              style={{
                width: '100%',
                maxWidth: gtMobile ? 450 : '100%',
                height: gtMobile ? 'calc(100vh - 28px)' : '100%',
                borderRadius: gtMobile ? 16 : 0,
                border: gtMobile ? '1px solid #1F1F1F' : 'none',
                overflowY: 'scroll',
                scrollSnapType: 'y mandatory',
                backgroundColor: '#000000',
                scrollbarWidth: 'none',
              }}>
              {items.map((item, idx) => (
                <ShortReelWeb
                  key={item.uri}
                  item={item}
                  isActive={idx === activeIndex}
                  isFocused={isFocused}
                  isMuted={isMuted}
                  isLiked={likedUris.has(item.uri)}
                  isSaved={savedUris.has(item.uri)}
                  onToggleMute={() => setIsMuted(m => !m)}
                  onToggleLike={() => toggleLike(item.uri)}
                  onDoubleTapLike={() => markLiked(item.uri)}
                  onToggleSave={() => toggleSave(item.uri)}
                  onShare={() => {
                    const rkey = item.uri.split('/').pop() || ''
                    void shareUrl(
                      `https://treemy.online/profile/${item.author.handle}/post/${rkey}`,
                    )
                  }}
                />
              ))}
            </div>

            {gtMobile && (
              <View
                style={[
                  a.absolute,
                  {right: 24, top: '50%', transform: [{translateY: -50}]},
                  a.gap_md,
                ]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={l`Previous Short`}
                  disabled={activeIndex === 0}
                  onPress={() => stepToIndex(-1)}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: '#141414',
                    borderWidth: 1,
                    borderColor: '#262626',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: activeIndex === 0 ? 0.35 : 1,
                  }}>
                  <ChevronUpIcon width={20} fill="#FFFFFF" />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={l`Next Short`}
                  disabled={activeIndex >= items.length - 1}
                  onPress={() => stepToIndex(1)}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: '#141414',
                    borderWidth: 1,
                    borderColor: '#262626',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: activeIndex >= items.length - 1 ? 0.35 : 1,
                  }}>
                  <ChevronDownIcon width={20} fill="#FFFFFF" />
                </Pressable>
              </View>
            )}
          </>
        )}
      </div>
    </Layout.Screen>
  )
}

export const Shorts = ShortsScreen
export default ShortsScreen
