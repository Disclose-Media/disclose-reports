export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getClient } from '@/lib/clients'
import {
  getCampaigns, getAds, getAccountSummary, getAdThumbnails,
  getLinkedIgAccount, getIgInsights, getPageInsights,
  type DatePreset, type IgInsightsSummary,
} from '@/lib/meta'
import { getWindsorOrganicData, getWindsorInstagramData, getWindsorFacebookPosts, getWindsorInstagramPosts, getWindsorIgAudience, getWindsorFbAudience, type WindsorInstagramResult, type WindsorPost, type WindsorIgAudienceData, type WindsorFbAudienceData, type CustomRange } from '@/lib/windsor'
import { getGoogleAdsData, type GoogleAdsResult } from '@/lib/google-ads'
import { getGoogleAdsNativeData, isGoogleAdsNativeConfigured, type GoogleAdsNativeResult } from '@/lib/google-ads-native'
import { getLinkedInData, type LinkedInResult } from '@/lib/linkedin'
import { getTikTokData, type TikTokResult } from '@/lib/tiktok'
import { DashboardClient } from './DashboardClient'
import { ExportButton } from '@/components/ExportButton'
import { ShareButton } from '@/components/ShareButton'
import { PeriodSelector } from '@/components/PeriodSelector'

const PRESETS: { label: string; value: DatePreset }[] = [
  { label: 'Today', value: 'today' },
  { label: '7 Days', value: 'last_7d' },
  { label: '14 Days', value: 'last_14d' },
  { label: '30 Days', value: 'last_30d' },
  { label: 'This Month', value: 'this_month' },
]

export default async function ClientPage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { period?: string; from?: string; to?: string; month?: string; tab?: string }
}) {
  const client = getClient(params.id)
  if (!client) notFound()

  const activeMonth = searchParams.month
  const isMonthPreset = searchParams.period === 'custom' && !!activeMonth
  const isCustom = searchParams.period === 'custom' && !!searchParams.from && !!searchParams.to && !activeMonth
  // Fall back to this_month if 'custom' has no valid params
  const rawPeriod = (searchParams.period === 'custom' && !isMonthPreset && !isCustom)
    ? 'this_month'
    : (searchParams.period || 'this_month')

  let period: DatePreset | CustomRange
  let periodLabel: string

  if (isMonthPreset && activeMonth) {
    const [y, m] = activeMonth.split('-').map(Number)
    const lastDay = new Date(y, m, 0).getDate()
    const from = `${y}-${String(m).padStart(2, '0')}-01`
    const to = `${y}-${String(m).padStart(2, '0')}-${lastDay}`
    period = { from, to }
    periodLabel = new Date(y, m - 1, 1).toLocaleDateString('en-NZ', { month: 'long', year: 'numeric' })
  } else if (isCustom) {
    period = { from: searchParams.from!, to: searchParams.to! }
    periodLabel = `${searchParams.from} to ${searchParams.to}`
  } else {
    period = rawPeriod as DatePreset
    const currentPreset = PRESETS.find((p) => p.value === rawPeriod) || PRESETS[3]
    periodLabel = currentPreset.label
  }

  let summary = null
  let campaigns: Awaited<ReturnType<typeof getCampaigns>> = []
  let ads: Awaited<ReturnType<typeof getAds>> = []
  let thumbnails: Record<string, string> = {}
  let windsorOrganic = null
  let igInsights: IgInsightsSummary | null = null
  let windsorInstagram: WindsorInstagramResult | null = null
  let igAudience: WindsorIgAudienceData | null = null
  let fbAudience: WindsorFbAudienceData | null = null
  let posts: WindsorPost[] = []
  let googleAdsData: GoogleAdsResult | null = null
  let linkedInData: LinkedInResult | null = null
  let tikTokData: TikTokResult | null = null
  let error = null

  try {
    const hasPaid = client.type === 'paid' && !!client.accountId
    const hasWindsor = !!client.windsorPageId
    const isOrganic = client.type === 'organic'
    const isLinkedIn = client.type === 'linkedin' && !!client.linkedinOrgId
    const isTikTok = client.type === 'tiktok' && !!client.tiktokAccountId
    const hasGoogleAds = !!client.googleAdsId

    const [paidIgUserIdRes, summaryRes, campaignsRes, adsRes, thumbnailsRes, windsorRes, igRes, windsorIgRes, fbPostsRes, igPostsRes, igAudienceRes, fbAudienceRes, googleAdsRes, linkedInRes, tikTokRes] = await Promise.all([
      client.type === 'paid' && hasWindsor ? getLinkedIgAccount(client.windsorPageId!).catch(() => null) : Promise.resolve(null),
      hasPaid ? getAccountSummary(client.accountId, period) : Promise.resolve(null),
      hasPaid ? getCampaigns(client.accountId, period) : Promise.resolve([]),
      hasPaid ? getAds(client.accountId, period) : Promise.resolve([]),
      hasPaid ? getAdThumbnails(client.accountId) : Promise.resolve({}),
      hasWindsor ? getWindsorOrganicData(client.windsorPageId!, period) : Promise.resolve(null),
      isOrganic && client.igUserId ? getIgInsights(client.igUserId, period).catch(() => null) : Promise.resolve(null),
      client.igUserId && isOrganic ? getWindsorInstagramData(client.igUserId, period) : Promise.resolve(null),
      isOrganic && hasWindsor ? getWindsorFacebookPosts(client.windsorPageId!, period).catch(() => []) : Promise.resolve([]),
      isOrganic && client.igUserId ? getWindsorInstagramPosts(client.igUserId, period).catch(() => []) : Promise.resolve([]),
      isOrganic && client.igUserId ? getWindsorIgAudience(client.igUserId).catch(() => null) : Promise.resolve(null),
      isOrganic && hasWindsor ? getWindsorFbAudience(client.windsorPageId!).catch(() => null) : Promise.resolve(null),
      hasGoogleAds
        ? (isGoogleAdsNativeConfigured()
            ? getGoogleAdsNativeData(client.googleAdsId!, period)
                .then(d => d ?? getGoogleAdsData(client.googleAdsId!, period).catch(() => null))
                .catch(() => getGoogleAdsData(client.googleAdsId!, period).catch(() => null))
            : getGoogleAdsData(client.googleAdsId!, period).catch(() => null))
        : Promise.resolve(null),
      isLinkedIn ? getLinkedInData(client.linkedinOrgId!, period).catch(() => null) : Promise.resolve(null),
      isTikTok ? getTikTokData(client.tiktokAccountId!, period).catch(() => null) : Promise.resolve(null),
    ])
    const paidIgUserId = paidIgUserIdRes as string | null

    // For paid clients: fetch IG insights now that we know the linked IG account ID.
    // Also run Windsor fallback in parallel if Windsor returned no data.
    const windsorHasData = windsorRes && (windsorRes.summary.views > 0 || windsorRes.summary.viewers > 0 || windsorRes.summary.visits > 0)
    const needsFallback = !windsorHasData && isOrganic && !!client.windsorPageId
    const [paidIgInsights, metaFbFallback] = await Promise.all([
      paidIgUserId ? getIgInsights(paidIgUserId, period).catch(() => null) : Promise.resolve(null),
      needsFallback ? getPageInsights(client.windsorPageId!, period).catch(() => null) : Promise.resolve(null),
    ])

    summary = summaryRes
    campaigns = campaignsRes as Awaited<ReturnType<typeof getCampaigns>>
    ads = adsRes as Awaited<ReturnType<typeof getAds>>
    thumbnails = thumbnailsRes as Record<string, string>

    if (needsFallback) {
      const metaFb = metaFbFallback
      if (metaFb && (metaFb.views > 0 || metaFb.viewers > 0 || metaFb.visits > 0)) {
        windsorOrganic = {
          summary: { views: metaFb.views, viewers: metaFb.viewers, interactions: metaFb.interactions, linkClicks: metaFb.linkClicks, visits: metaFb.visits, follows: metaFb.follows, totalPageLikes: 0 },
          daily: [],
        }
      } else {
        windsorOrganic = windsorRes
      }
    } else {
      windsorOrganic = windsorRes
    }
    igInsights = (paidIgInsights ?? igRes) as IgInsightsSummary | null
    windsorInstagram = windsorIgRes as WindsorInstagramResult | null
    igAudience = igAudienceRes as WindsorIgAudienceData | null
    fbAudience = fbAudienceRes as WindsorFbAudienceData | null
    googleAdsData = client.type === 'google' ? (googleAdsRes as GoogleAdsResult | null) : null
    linkedInData = linkedInRes as LinkedInResult | null
    tikTokData = tikTokRes as TikTokResult | null
    posts = [...(fbPostsRes as WindsorPost[]), ...(igPostsRes as WindsorPost[])].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    )
  } catch (e: unknown) {
    error = e instanceof Error ? e.message : 'Failed to load data'
  }

  const now = new Date()
  const dateLabel = now.toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="min-h-screen bg-[#F8F6F2]">

      {/* Print-only header */}
      <div className="print-header hidden items-center justify-between pb-4 mb-6 px-0" style={{ borderBottom: '2.5px solid #C8972D' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
          <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '8pt', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#C8972D', margin: 0 }}>
            Disclose Media · Performance Report
          </p>
          <h1 style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '20pt', fontWeight: 800, color: '#111111', letterSpacing: '-0.02em', margin: 0 }}>
            {client.name}
          </h1>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '9pt', color: '#666666', margin: 0 }}>
            {periodLabel} &nbsp;·&nbsp; {client.type === 'organic' ? 'Organic · Facebook & Instagram' : 'Paid Media · Meta Ads'} &nbsp;·&nbsp; Generated {new Date().toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <img src="/dm-logo-white.png" alt="Disclose Media" style={{ height: '36px', filter: 'invert(1)', opacity: 0.85 }} />
      </div>

      {/* Client hero — dark */}
      <div className="print:hidden bg-[#111111] px-8 pt-7 pb-6">
        <div className="flex items-center gap-2 mb-4">
          <Link href="/" className="text-[10px] text-[#666666] hover:text-[#C8972D] transition-colors" style={{ fontFamily: 'Inter, sans-serif' }}>
            All Clients
          </Link>
          <span className="text-[#444444]">›</span>
          <span className="text-[10px] text-[#888888]" style={{ fontFamily: 'Inter, sans-serif' }}>
            {client.name}
          </span>
        </div>

        <p
          className="text-[10px] uppercase tracking-[0.18em] mb-2"
          style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600, color: '#C8972D' }}
        >
          {client.type === 'organic'
            ? 'Organic · Facebook & Instagram'
            : client.type === 'google'
            ? 'Google Ads'
            : client.type === 'linkedin'
            ? 'LinkedIn'
            : client.type === 'tiktok'
            ? 'TikTok'
            : 'Meta Ads'}
          {client.windsorPageId && client.type === 'paid' && ' · Organic'}
          {client.hasLeadGen && ' · Lead Generation'}
        </p>

        <div className="flex items-end justify-between flex-wrap gap-4 mb-5">
          <h1
            className="text-[26px] font-extrabold text-white leading-tight"
            style={{ fontFamily: 'Montserrat, sans-serif', letterSpacing: '-0.02em' }}
          >
            {client.name}
          </h1>
          <div className="flex items-center gap-3">
            <ShareButton shareUrl={`https://reports.disclosemedia.co.nz/share/${client.shareToken}`} />
            <ExportButton clientId={params.id} clientType={client.type} period={rawPeriod} customFrom={searchParams.from} customTo={searchParams.to} clientName={client.name} periodLabel={periodLabel} />
            <span className="flex items-center gap-2 text-[10px] text-emerald-400 border border-emerald-900/40 bg-emerald-900/20 px-3 py-1.5 rounded-full" style={{ fontFamily: 'Inter, sans-serif' }}>
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
              Live
            </span>
            <span className="text-[11px] text-[#666666]" style={{ fontFamily: 'Inter, sans-serif' }}>{dateLabel}</span>
          </div>
        </div>

        <div className="print:hidden">
          <PeriodSelector period={rawPeriod} customFrom={searchParams.from} customTo={searchParams.to} activeMonth={activeMonth} />
        </div>
      </div>

      <div style={{ height: '2px', background: 'linear-gradient(90deg, #C8972D 0%, rgba(200,151,45,0.15) 100%)' }} />

      <main className="px-8 py-8">
        {error ? (
          <div className="bg-white border border-red-100 rounded-[8px] p-8 text-center max-w-lg mx-auto shadow-sm">
            <div className="w-10 h-10 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-3">
              <span className="text-red-500 text-sm font-bold">!</span>
            </div>
            <p className="text-[#111111] font-semibold mb-1" style={{ fontFamily: 'Montserrat, sans-serif' }}>Unable to load data</p>
            <p className="text-[#888888] text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>{error}</p>
          </div>
        ) : client.type === 'google' && !googleAdsData ? (
          <div className="bg-white border border-amber-100 rounded-[8px] p-8 text-center max-w-lg mx-auto shadow-sm">
            <p className="text-[#111111] font-semibold mb-1" style={{ fontFamily: 'Montserrat, sans-serif' }}>No Google Ads data returned</p>
            <p className="text-[#888888] text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>The API returned no campaigns for this period. Try a different date range.</p>
          </div>
        ) : (
          <DashboardClient
            client={client}
            summary={summary}
            campaigns={campaigns}
            ads={ads}
            thumbnails={thumbnails}
            period={periodLabel}
            windsorOrganic={windsorOrganic}
            igInsights={igInsights}
            windsorInstagram={windsorInstagram}
            igAudience={igAudience}
            fbAudience={fbAudience}
            posts={posts}
            googleAdsData={googleAdsData}
            linkedInData={linkedInData}
            tikTokData={tikTokData}
            initialTab={searchParams.tab}
          />
        )}
      </main>

      <footer className="border-t border-[#E8E4DC] px-8 py-5 mt-4">
        <span className="text-[10px] text-[#AAAAAA] uppercase tracking-[0.15em]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          {client.name} · Confidential Report
        </span>
      </footer>
    </div>
  )
}
// Tue Sep  1 20:52:10 NZST 2026
