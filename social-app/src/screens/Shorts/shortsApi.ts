import {IS_WEB} from '#/env'

const PUBLIC_FEED_ORIGIN = 'https://public.api.bsky.app'
const DISCOVER_FEED_URI =
  'at://did:plc:z72i7hdynmk6r22z27h6tvur/app.bsky.feed.generator/whats-hot'
const VIDEO_FEED_URI =
  'at://did:plc:z72i7hdynmk6r22z27h6tvur/app.bsky.feed.generator/thevids'

export interface ShortVideoItem {
  uri: string
  cid: string
  author: {
    did: string
    handle: string
    displayName: string
    avatar?: string
  }
  text: string
  playlist: string
  thumbnail?: string
  aspectRatio?: {width: number; height: number}
  likeCount: number
  repostCount: number
  replyCount: number
  createdAt?: string
}

export interface ShortsFeedPage {
  items: ShortVideoItem[]
  cursor?: string
}

interface RawVideoView {
  $type?: string
  playlist?: string
  thumbnail?: string
  aspectRatio?: {width?: number; height?: number}
}

interface RawFeedEntry {
  post?: {
    uri?: string
    cid?: string
    author?: {
      did?: string
      handle?: string
      displayName?: string
      avatar?: string
    }
    record?: {
      text?: string
      createdAt?: string
    }
    embed?: RawVideoView & {
      media?: RawVideoView
    }
    likeCount?: number
    repostCount?: number
    replyCount?: number
  }
}

function extractVideoView(
  embed?: NonNullable<RawFeedEntry['post']>['embed'],
): RawVideoView | null {
  if (!embed) return null
  if (embed.$type === 'app.bsky.embed.video#view' && embed.playlist) {
    return embed
  }
  if (
    embed.$type === 'app.bsky.embed.recordWithMedia#view' &&
    embed.media?.$type === 'app.bsky.embed.video#view' &&
    embed.media.playlist
  ) {
    return embed.media
  }
  if (embed.playlist) {
    return embed
  }
  return null
}

function parseShortsFeed(data: {
  feed?: RawFeedEntry[]
  cursor?: string
}): ShortsFeedPage {
  const seen = new Set<string>()
  const items: ShortVideoItem[] = []

  for (const entry of data.feed ?? []) {
    const post = entry.post
    if (!post?.uri || !post.cid || seen.has(post.uri)) continue
    const video = extractVideoView(post.embed)
    if (!video?.playlist) continue
    seen.add(post.uri)
    const ar = video.aspectRatio
    items.push({
      uri: post.uri,
      cid: post.cid,
      author: {
        did: post.author?.did ?? '',
        handle: post.author?.handle ?? 'creator',
        displayName:
          post.author?.displayName || post.author?.handle || 'Creator',
        avatar: post.author?.avatar,
      },
      text: typeof post.record?.text === 'string' ? post.record.text : '',
      playlist: video.playlist,
      thumbnail: video.thumbnail,
      aspectRatio:
        ar?.width && ar?.height
          ? {width: ar.width, height: ar.height}
          : undefined,
      likeCount: typeof post.likeCount === 'number' ? post.likeCount : 0,
      repostCount: typeof post.repostCount === 'number' ? post.repostCount : 0,
      replyCount: typeof post.replyCount === 'number' ? post.replyCount : 0,
      createdAt: post.record?.createdAt,
    })
  }

  return {
    items,
    cursor: data.cursor,
  }
}

async function requestPublicFeed(
  feedUri: string,
  cursor?: string,
  limit = 100,
): Promise<ShortsFeedPage> {
  const params = new URLSearchParams({
    feed: feedUri,
    limit: String(limit),
  })
  if (cursor) {
    params.set('cursor', cursor)
  }

  const directUrl = `${PUBLIC_FEED_ORIGIN}/xrpc/app.bsky.feed.getFeed?${params.toString()}`
  try {
    const res = await fetch(directUrl, {
      headers: {Accept: 'application/json'},
    })
    if (res.ok) {
      const json = (await res.json()) as {
        feed?: RawFeedEntry[]
        cursor?: string
      }
      return parseShortsFeed(json)
    }
  } catch (err) {
    if (!IS_WEB) throw err
  }

  if (IS_WEB) {
    // Fallback to same-origin Caddy reverse proxy if browser CORS blocks direct access
    const proxyRes = await fetch(`/api/shorts-feed?${params.toString()}`, {
      headers: {Accept: 'application/json'},
    })
    if (!proxyRes.ok) {
      throw new Error(`Shorts feed HTTP ${proxyRes.status}`)
    }
    const json = (await proxyRes.json()) as {
      feed?: RawFeedEntry[]
      cursor?: string
    }
    return parseShortsFeed(json)
  }

  throw new Error('Unable to reach Shorts feed')
}

/**
 * Fetches read-only vertical HLS video reels without writing to any user PDS.
 * Collects multiple pages of trending posts filtered for embedded HLS videos,
 * trying the dedicated video generator first if publicly accessible.
 */
export async function fetchShortsFeed(
  cursor?: string,
): Promise<ShortsFeedPage> {
  if (!cursor) {
    try {
      const directVids = await requestPublicFeed(VIDEO_FEED_URI, undefined, 25)
      if (directVids.items.length > 0) {
        return directVids
      }
    } catch {
      // Dedicated video generator requires auth for unauthenticated guests; fall through to Discover video filter
    }
  }

  const seen = new Set<string>()
  const collected: ShortVideoItem[] = []
  let nextCursor = cursor

  for (let page = 0; page < 3; page++) {
    const res = await requestPublicFeed(DISCOVER_FEED_URI, nextCursor, 100)
    for (const item of res.items) {
      if (!seen.has(item.uri)) {
        seen.add(item.uri)
        collected.push(item)
      }
    }
    nextCursor = res.cursor
    if (collected.length >= 12 || !nextCursor) {
      break
    }
  }

  return {
    items: collected,
    cursor: nextCursor,
  }
}
