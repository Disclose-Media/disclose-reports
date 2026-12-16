import type { Period } from './windsor'
import { periodToDates } from './windsor'

const BASE = 'https://connectors.windsor.ai'
const KEY = process.env.WINDSOR_API_KEY!

export type LinkedInSummary = {
  accountName: string
  followers: number
  newFollowersOrganic: number
  impressions: number
  uniqueImpressions: number
  clicks: number
  totalEngagements: number
  engagementRate: number
  likes: number
  comments: number
  shares: number
  pageViews: number
}

export type LinkedInDailyRow = {
  date: string
  impressions: number
  clicks: number
  engagements: number
  newFollowers: number
}

export type LinkedInPost = {
  id: string
  text: string
  publishedAt: string
  permalink: string
  imageUrl: string
  impressions: number
  clicks: number
  likes: number
  comments: number
  shares: number
  totalEngagements: number
  engagementRate: number
  postType: string
}

export type LinkedInResult = {
  summary: LinkedInSummary
  daily: LinkedInDailyRow[]
  posts: LinkedInPost[]
}

const EMPTY: LinkedInResult = {
  summary: {
    accountName: '',
    followers: 0, newFollowersOrganic: 0, impressions: 0, uniqueImpressions: 0,
    clicks: 0, totalEngagements: 0, engagementRate: 0, likes: 0, comments: 0,
    shares: 0, pageViews: 0,
  },
  daily: [],
  posts: [],
}

export async function getLinkedInData(orgId: string, period: Period = 'last_30d'): Promise<LinkedInResult> {
  const { dateFrom, dateTo } = periodToDates(period)

  const analyticsFields = [
    'date', 'account_id', 'account_name',
    'organization_follower_count',
    'followers_gain_organic',
    'account_analytics_impression_count',
    'account_analytics_unique_impressions_count',
    'account_analytics_click_count',
    'account_analytics_total_engagements',
    'account_analytics_engagement',
    'account_analytics_like_count',
    'account_analytics_comment_count',
    'account_analytics_share_count',
    'all_page_views',
  ].join(',')

  const postFields = [
    'account_id', 'share_id', 'share_text', 'share_created_time',
    'share_impression_count', 'share_clicks_count', 'share_like_count',
    'share_comment_count', 'share_count', 'share_total_engagements',
    'share_engagement_rate', 'share_image_url', 'share_url', 'share_post_type',
  ].join(',')

  const fetchWithAccountId = (fields: string) => {
    const url = new URL(`${BASE}/linkedin_organic`)
    url.searchParams.set('api_key', KEY)
    url.searchParams.set('fields', fields)
    url.searchParams.set('date_from', dateFrom)
    url.searchParams.set('date_to', dateTo)
    url.searchParams.set('_account_id', orgId)
    return fetch(url.toString(), { next: { revalidate: 300 } })
  }

  try {
    const [analyticsRes, postsRes] = await Promise.all([
      fetchWithAccountId(analyticsFields),
      fetchWithAccountId(postFields),
    ])

    const [analyticsJson, postsJson] = await Promise.all([
      analyticsRes.ok ? analyticsRes.json() : { data: [] },
      postsRes.ok ? postsRes.json() : { data: [] },
    ])

    const analyticsRows: Record<string, unknown>[] = analyticsJson.data ?? analyticsJson.result ?? (Array.isArray(analyticsJson) ? analyticsJson : [])
    const postRows: Record<string, unknown>[] = postsJson.data ?? postsJson.result ?? (Array.isArray(postsJson) ? postsJson : [])

    // --- Daily analytics ---
    const byDate = new Map<string, LinkedInDailyRow>()
    let accountName = ''
    let maxFollowers = 0
    let totalNewFollowers = 0, totalImpressions = 0, totalUniqueImpressions = 0
    let totalClicks = 0, totalEngagements = 0, totalLikes = 0, totalComments = 0
    let totalShares = 0, totalPageViews = 0, engagementRateSum = 0, engagementRateDays = 0

    for (const row of analyticsRows) {
      if (row.account_id != null && row.account_id !== '' && String(row.account_id) !== orgId) continue
      const date = String(row.date ?? '')
      if (!date) continue
      if (!accountName && row.account_name) accountName = String(row.account_name)

      const follCount = Number(row.organization_follower_count) || 0
      if (follCount > maxFollowers) maxFollowers = follCount

      const newFoll = Number(row.followers_gain_organic) || 0
      const impr = Number(row.account_analytics_impression_count) || 0
      const uImpr = Number(row.account_analytics_unique_impressions_count) || 0
      const clicks = Number(row.account_analytics_click_count) || 0
      const engag = Number(row.account_analytics_total_engagements) || 0
      const likes = Number(row.account_analytics_like_count) || 0
      const comments = Number(row.account_analytics_comment_count) || 0
      const shares = Number(row.account_analytics_share_count) || 0
      const pv = Number(row.all_page_views) || 0
      const er = Number(row.account_analytics_engagement) || 0

      totalNewFollowers += newFoll
      totalImpressions += impr
      totalUniqueImpressions += uImpr
      totalClicks += clicks
      totalEngagements += engag
      totalLikes += likes
      totalComments += comments
      totalShares += shares
      totalPageViews += pv
      if (er > 0) { engagementRateSum += er; engagementRateDays++ }

      if (!byDate.has(date)) {
        byDate.set(date, { date, impressions: 0, clicks: 0, engagements: 0, newFollowers: 0 })
      }
      const d = byDate.get(date)!
      d.impressions += impr
      d.clicks += clicks
      d.engagements += engag
      d.newFollowers += newFoll
    }

    const daily = Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date))
    const avgEngagementRate = engagementRateDays > 0 ? engagementRateSum / engagementRateDays : 0

    // --- Posts ---
    const postMap = new Map<string, LinkedInPost>()
    for (const row of postRows) {
      if (row.account_id != null && row.account_id !== '' && String(row.account_id) !== orgId) continue
      const id = String(row.share_id ?? '')
      if (!id) continue
      if (!postMap.has(id)) {
        postMap.set(id, {
          id,
          text: String(row.share_text ?? ''),
          publishedAt: String(row.share_created_time ?? ''),
          permalink: String(row.share_url ?? ''),
          imageUrl: String(row.share_image_url ?? ''),
          impressions: Number(row.share_impression_count) || 0,
          clicks: Number(row.share_clicks_count) || 0,
          likes: Number(row.share_like_count) || 0,
          comments: Number(row.share_comment_count) || 0,
          shares: Number(row.share_count) || 0,
          totalEngagements: Number(row.share_total_engagements) || 0,
          engagementRate: Number(row.share_engagement_rate) || 0,
          postType: String(row.share_post_type ?? 'text'),
        })
      } else {
        const p = postMap.get(id)!
        p.impressions = Math.max(p.impressions, Number(row.share_impression_count) || 0)
        p.clicks = Math.max(p.clicks, Number(row.share_clicks_count) || 0)
        p.likes = Math.max(p.likes, Number(row.share_like_count) || 0)
        p.comments = Math.max(p.comments, Number(row.share_comment_count) || 0)
        p.shares = Math.max(p.shares, Number(row.share_count) || 0)
        p.totalEngagements = Math.max(p.totalEngagements, Number(row.share_total_engagements) || 0)
      }
    }

    const posts = Array.from(postMap.values()).sort((a, b) => {
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    })

    return {
      summary: {
        accountName,
        followers: maxFollowers,
        newFollowersOrganic: totalNewFollowers,
        impressions: totalImpressions,
        uniqueImpressions: totalUniqueImpressions,
        clicks: totalClicks,
        totalEngagements,
        engagementRate: avgEngagementRate,
        likes: totalLikes,
        comments: totalComments,
        shares: totalShares,
        pageViews: totalPageViews,
      },
      daily,
      posts,
    }
  } catch {
    return EMPTY
  }
}
