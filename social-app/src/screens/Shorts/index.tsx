import {memo, useCallback, useEffect, useRef, useState} from 'react'
import {
  ActivityIndicator,
  FlatList,
  type ListRenderItem,
  Pressable,
  useWindowDimensions,
  View,
} from 'react-native'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {useIsFocused} from '@react-navigation/native'
import {type NativeStackScreenProps} from '@react-navigation/native-stack'
import {LinearGradient} from 'expo-linear-gradient'
import {createVideoPlayer, type VideoPlayer, VideoView} from 'expo-video'
import {Trans, useLingui} from '@lingui/react/macro'

import {type CommonNavigatorParams} from '#/lib/routes/types'
import {shareUrl} from '#/lib/sharing'
import {atoms as a} from '#/alf'
import {Button, ButtonText} from '#/components/Button'
import {ArrowShareRight_Stroke2_Corner2_Rounded as ShareIcon} from '#/components/icons/ArrowShareRight'
import {
  Bookmark_Filled_Corner0_Rounded as BookmarkFilledIcon,
  Bookmark_Stroke2_Corner0_Rounded as BookmarkIcon,
} from '#/components/icons/Bookmark'
import {
  Heart2_Filled_Stroke2_Corner0_Rounded as HeartFilledIcon,
  Heart2_Stroke2_Corner0_Rounded as HeartIcon,
} from '#/components/icons/Heart2'
import {Mute_Stroke2_Corner0_Rounded as MuteIcon} from '#/components/icons/Mute'
import {Play_Filled_Corner2_Rounded as PlayIcon} from '#/components/icons/Play'
import {SpeakerVolumeFull_Stroke2_Corner0_Rounded as VolumeIcon} from '#/components/icons/SpeakerVolumeFull'
import {KeepAwake} from '#/components/KeepAwake'
import * as Layout from '#/components/Layout'
import {Text} from '#/components/Typography'
import {UserAvatar} from '#/view/com/util/UserAvatar'
import {fetchShortsFeed, type ShortVideoItem} from './shortsApi'
import {formatShortCount, useShortsStorage} from './useShortsStorage'

type Props = NativeStackScreenProps<CommonNavigatorParams, 'Shorts'>

const ShortReelNative = memo(function ShortReelNative({
  item,
  viewportHeight,
  isActive,
  isFocused,
  isMuted,
  isLiked,
  isSaved,
  bottomPad,
  onToggleMute,
  onToggleLike,
  onDoubleTapLike,
  onToggleSave,
  onShare,
}: {
  item: ShortVideoItem
  viewportHeight: number
  isActive: boolean
  isFocused: boolean
  isMuted: boolean
  isLiked: boolean
  isSaved: boolean
  bottomPad: number
  onToggleMute: () => void
  onToggleLike: () => void
  onDoubleTapLike: () => void
  onToggleSave: () => void
  onShare: () => void
}) {
  const {t: l} = useLingui()
  const [player, setPlayer] = useState<VideoPlayer | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [showHeartPulse, setShowHeartPulse] = useState(false)
  const lastTapRef = useRef(0)
  const singleTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const p = createVideoPlayer(item.playlist)
    p.loop = true
    p.muted = isMuted
    setPlayer(p)
    return () => {
      p.release()
    }
    // Re-create only when source changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.playlist])

  useEffect(() => {
    if (!player) return
    player.muted = isMuted
  }, [player, isMuted])

  useEffect(() => {
    if (!player) return
    if (isActive && isFocused) {
      setIsPaused(false)
      player.play()
    } else {
      player.pause()
    }
  }, [player, isActive, isFocused])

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
      if (!player) return
      if (isPaused) {
        player.play()
        setIsPaused(false)
      } else {
        player.pause()
        setIsPaused(true)
      }
    }, 270)
  }

  const displayedLikes = item.likeCount + (isLiked ? 1 : 0)

  return (
    <View
      style={{
        width: '100%',
        height: viewportHeight,
        backgroundColor: '#000000',
      }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={l`Toggle video playback`}
        onPress={handleTap}
        style={a.flex_1}>
        {player && (
          <VideoView
            player={player}
            style={a.flex_1}
            contentFit="cover"
            nativeControls={false}
          />
        )}
      </Pressable>

      {isPaused && (
        <View
          pointerEvents="none"
          style={[a.absolute, a.inset_0, a.justify_center, a.align_center]}>
          <View
            style={{
              width: 68,
              height: 68,
              borderRadius: 34,
              backgroundColor: 'rgba(0,0,0,0.6)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.2)',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <PlayIcon width={30} fill="#FFFFFF" />
          </View>
        </View>
      )}

      {showHeartPulse && (
        <View
          pointerEvents="none"
          style={[a.absolute, a.inset_0, a.justify_center, a.align_center]}>
          <HeartFilledIcon width={84} fill="#FFFFFF" />
        </View>
      )}

      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.92)']}
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 220,
        }}
      />

      <View
        pointerEvents="none"
        style={[
          a.absolute,
          {left: 16, right: 82, bottom: bottomPad + 16},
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
            style={[a.text_sm, a.leading_snug, {color: '#FFFFFF'}]}>
            {item.text}
          </Text>
        ) : null}
      </View>

      <View
        style={[
          a.absolute,
          {right: 12, bottom: bottomPad + 16},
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
    </View>
  )
})

export function ShortsScreen(_props: Props) {
  const {t: l} = useLingui()
  const insets = useSafeAreaInsets()
  const {height: windowHeight} = useWindowDimensions()
  const isFocused = useIsFocused()

  const [viewportHeight, setViewportHeight] = useState(windowHeight)
  const [items, setItems] = useState<ShortVideoItem[]>([])
  const [cursor, setCursor] = useState<string | undefined>(undefined)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isMuted, setIsMuted] = useState(false)
  const loadingMoreRef = useRef(false)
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

  const onViewableItemsChanged = useRef(
    ({viewableItems}: {viewableItems: Array<{index?: number | null}>}) => {
      const first = viewableItems[0]
      if (first?.index != null) {
        setActiveIndex(first.index)
      }
    },
  )

  const renderItem: ListRenderItem<ShortVideoItem> = useCallback(
    ({item, index}) => (
      <ShortReelNative
        item={item}
        viewportHeight={viewportHeight}
        isActive={index === activeIndex}
        isFocused={isFocused}
        isMuted={isMuted}
        isLiked={likedUris.has(item.uri)}
        isSaved={savedUris.has(item.uri)}
        bottomPad={insets.bottom + 64}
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
    ),
    [
      viewportHeight,
      activeIndex,
      isFocused,
      isMuted,
      likedUris,
      savedUris,
      insets.bottom,
      toggleLike,
      markLiked,
      toggleSave,
    ],
  )

  return (
    <Layout.Screen style={{backgroundColor: '#000000', flex: 1}}>
      {isFocused && <KeepAwake />}
      <View
        style={[a.flex_1, {backgroundColor: '#000000'}]}
        onLayout={e => {
          const h = e.nativeEvent.layout.height
          if (h > 0 && h !== viewportHeight) {
            setViewportHeight(h)
          }
        }}>
        <View
          pointerEvents="none"
          style={[a.absolute, {top: insets.top + 12, left: 16, zIndex: 20}]}>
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
          <FlatList
            data={items}
            keyExtractor={item => item.uri}
            renderItem={renderItem}
            pagingEnabled
            showsVerticalScrollIndicator={false}
            snapToInterval={viewportHeight}
            snapToAlignment="start"
            decelerationRate="fast"
            getItemLayout={(_data, index) => ({
              length: viewportHeight,
              offset: viewportHeight * index,
              index,
            })}
            viewabilityConfig={{itemVisiblePercentThreshold: 80}}
            onViewableItemsChanged={onViewableItemsChanged.current}
            onEndReached={() => void loadMore()}
            onEndReachedThreshold={2}
            windowSize={3}
            maxToRenderPerBatch={2}
            removeClippedSubviews
          />
        )}
      </View>
    </Layout.Screen>
  )
}

export const Shorts = ShortsScreen
export default ShortsScreen
