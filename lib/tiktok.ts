import type { Period } from './windsor'
import { periodToDates } from './windsor'

const BASE = 'https://connectors.windsor.ai'
const KEY = process.env.WINDSOR_API_KEY!

export type TikTokSummary = {
  accountName: string
  username: string
  totalFollowers: number
  netNewFollowers: number
  videoViews: number
  reachedAudience: number
  engagedAudience: number
  likes: number
  comments: number
  shares: number
  profileViews: number
}

export type TikTokDailyRow = {
  date: string
  videoViews: number
  reachedAudience: number
  likes: number
  newFollowers: number
}

export type TikTokVideo = {
  id: string
  caption: string
  thumbnailUrl: string
  shareUrl: string
  publishedAt: string
  views: number
  reach: number
  likes: number
  comments: number
  shares: number
  newFollowers: number
  avgTimeWatched: number
  fullWatchRate: number
  duration: number
}

export type TikTokResult = {
  summary: TikTokSummary
  daily: TikTokDailyRow[]
  videos: TikTokVideo[]
}

const EMPTY: TikTokResult = {
  summary: {
    accountName: '', username: '', totalFollowers: 0, netNewFollowers: 0,
    videoViews: 0, reachedAudience: 0, engagedAudience: 0,
    likes: 0, comments: 0, shares: 0, profileViews: 0,
  },
  daily: [],
  videos: [],
}

export async function getTikTokData(accountId: string, period: Period = 'last_30d'): Promise<TikTokResult> {
  const { dateFrom, dateTo } = periodToDates(period)

  const accountFields = [
    'date', 'account_id', 'account_name', 'username',
    'total_followers_count',
    'followers_count',
    'video_views',
    'unique_video_views',
    'engaged_audience',
    'likes', 'comments', 'shares',
    'profile_views',
  ].join(',')

  const videoFields = [
    'account_id', 'video_id', 'video_caption', 'video_thumbnail_url',
    'video_share_url', 'video_create_datetime',
    'video_views_count', 'video_reach', 'video_likes', 'video_comments',
    'video_shares', 'video_new_followers',
    'video_average_time_watched', 'video_full_watched_rate', 'video_duration',
  ].join(',')

  const fetchWithAccountId = (fields: string) => {
    const url = new URL(`${BASE}/tiktok_organic`)
    url.searchParams.set('api_key', KEY)
    url.searchParams.set('fields', fields)
    url.searchParams.set('date_from', dateFrom)
    url.searchParams.set('date_to', dateTo)
    url.searchParams.set('_account_id', accountId)
    return fetch(url.toString(), { next: { revalidate: 300 } })
  }

  try {
    const [accountRes, videoRes] = await Promise.all([
      fetchWithAccountId(accountFields),
      fetchWithAccountId(videoFields),
    ])

    const [accountJson, videoJson] = await Promise.all([
      accountRes.ok ? accountRes.json() : { data: [] },
      videoRes.ok ? videoRes.json() : { data: [] },
    ])

    const accountRows: Record<string, unknown>[] = accountJson.data ?? accountJson.result ?? (Array.isArray(accountJson) ? accountJson : [])
    const videoRows: Record<string, unknown>[] = videoJson.data ?? videoJson.result ?? (Array.isArray(videoJson) ? videoJson : [])

    // --- Daily account metrics ---
    const byDate = new Map<string, TikTokDailyRow>()
    let accountName = ''
    let username = ''
    let maxFollowers = 0
    let totalNetFollowers = 0, totalViews = 0, totalReached = 0, totalEngaged = 0
    let totalLikes = 0, totalComments = 0, totalShares = 0, totalProfileViews = 0

    for (const row of accountRows) {
      if (row.account_id != null && row.account_id !== '' && String(row.account_id) !== accountId) continue
      const date = String(row.date ?? '')
      if (!date) continue
      if (!accountName && row.account_name) accountName = String(row.account_name)
      if (!username && row.username) username = String(row.username)

      const follTotal = Number(row.total_followers_count) || 0
      if (follTotal > maxFollowers) maxFollowers = follTotal

      const netFoll = Number(row.followers_count) || 0
      const views = Number(row.video_views) || 0
      const reached = Number(row.unique_video_views) || 0
      const engaged = Number(row.engaged_audience) || 0
      const likes = Number(row.likes) || 0
      const comments = Number(row.comments) || 0
      const shares = Number(row.shares) || 0
      const pv = Number(row.profile_views) || 0

      totalNetFollowers += netFoll
      totalViews += views
      totalReached += reached
      totalEngaged += engaged
      totalLikes += likes
      totalComments += comments
      totalShares += shares
      totalProfileViews += pv

      if (!byDate.has(date)) {
        byDate.set(date, { date, videoViews: 0, reachedAudience: 0, likes: 0, newFollowers: 0 })
      }
      const d = byDate.get(date)!
      d.videoViews += views
      d.reachedAudience += reached
      d.likes += likes
      d.newFollowers += netFoll
    }

    const daily = Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date))

    // --- Videos ---
    const videoMap = new Map<string, TikTokVideo>()
    for (const row of videoRows) {
      if (row.account_id != null && row.account_id !== '' && String(row.account_id) !== accountId) continue
      const id = String(row.video_id ?? '')
      if (!id) continue
      if (!videoMap.has(id)) {
        videoMap.set(id, {
          id,
          caption: String(row.video_caption ?? ''),
          thumbnailUrl: String(row.video_thumbnail_url ?? ''),
          shareUrl: String(row.video_share_url ?? ''),
          publishedAt: String(row.video_create_datetime ?? ''),
          views: Number(row.video_views_count) || 0,
          reach: Number(row.video_reach) || 0,
          likes: Number(row.video_likes) || 0,
          comments: Number(row.video_comments) || 0,
          shares: Number(row.video_shares) || 0,
          newFollowers: Number(row.video_new_followers) || 0,
          avgTimeWatched: Number(row.video_average_time_watched) || 0,
          fullWatchRate: Number(row.video_full_watched_rate) || 0,
          duration: Number(row.video_duration) || 0,
        })
      } else {
        const v = videoMap.get(id)!
        v.views = Math.max(v.views, Number(row.video_views_count) || 0)
        v.reach = Math.max(v.reach, Number(row.video_reach) || 0)
        v.likes = Math.max(v.likes, Number(row.video_likes) || 0)
        v.comments = Math.max(v.comments, Number(row.video_comments) || 0)
        v.shares = Math.max(v.shares, Number(row.video_shares) || 0)
        v.newFollowers = Math.max(v.newFollowers, Number(row.video_new_followers) || 0)
        if (!v.avgTimeWatched && row.video_average_time_watched) v.avgTimeWatched = Number(row.video_average_time_watched) || 0
        if (!v.fullWatchRate && row.video_full_watched_rate) v.fullWatchRate = Number(row.video_full_watched_rate) || 0
      }
    }

    const videos = Array.from(videoMap.values()).sort((a, b) => {
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    })

    return {
      summary: {
        accountName, username,
        totalFollowers: maxFollowers,
        netNewFollowers: totalNetFollowers,
        videoViews: totalViews,
        reachedAudience: totalReached,
        engagedAudience: totalEngaged,
        likes: totalLikes,
        comments: totalComments,
        shares: totalShares,
        profileViews: totalProfileViews,
      },
      daily,
      videos,
    }
  } catch {
    return EMPTY
  }
}
