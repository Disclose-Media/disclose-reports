'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { LinkedInResult, LinkedInPost } from '@/lib/linkedin'

const LI_BLUE = '#0A66C2'

function fmtNum(n: number, decimals = 0) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString('en-NZ', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

function fmtPct(n: number) {
  return `${(n * 100).toFixed(2)}%`
}

function fmtDate(iso: string) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso.split('T')[0]
  return d.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })
}

function KpiCard({ label, value, gold, green, sub }: { label: string; value: string; gold?: boolean; green?: boolean; sub?: string }) {
  return (
    <div className="bg-white border border-[#E8E4DC] rounded-[8px] p-4 hover:border-[#0A66C2]/40 hover:shadow-[0_2px_16px_rgba(10,102,194,0.06)] transition-all duration-200">
      <p className="text-[9px] uppercase tracking-[0.15em] text-[#AAAAAA] mb-2" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>{label}</p>
      <p className={`text-[22px] font-bold tracking-tight leading-none ${gold ? 'text-[#C8972D]' : green ? 'text-emerald-600' : 'text-[#111111]'}`} style={{ fontFamily: 'Montserrat, sans-serif', letterSpacing: '-0.02em' }}>
        {value}
      </p>
      {sub && <p className="text-[10px] text-[#AAAAAA] mt-1.5" style={{ fontFamily: 'Inter, sans-serif' }}>{sub}</p>}
    </div>
  )
}

function LinkedInIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  )
}

function PostTypeIcon({ type }: { type: string }) {
  const t = type.toLowerCase()
  if (t === 'video') return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="5 3 19 12 5 21 5 3"/>
    </svg>
  )
  if (t === 'image' || t === 'multiimage') return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
    </svg>
  )
  if (t === 'article') return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  )
  if (t === 'document') return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/>
    </svg>
  )
  // text / default
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/>
    </svg>
  )
}

type SortCol = 'impressions' | 'clicks' | 'likes' | 'comments' | 'shares' | 'engagements' | 'engagementRate' | 'date'

function PostsTable({ posts }: { posts: LinkedInPost[] }) {
  const [sortCol, setSortCol] = useState<SortCol>('impressions')
  const [sortAsc, setSortAsc] = useState(false)

  function handleSort(col: SortCol) {
    if (sortCol === col) setSortAsc(a => !a)
    else { setSortCol(col); setSortAsc(false) }
  }

  function getVal(p: LinkedInPost, col: SortCol): number {
    switch (col) {
      case 'impressions': return p.impressions
      case 'clicks': return p.clicks
      case 'likes': return p.likes
      case 'comments': return p.comments
      case 'shares': return p.shares
      case 'engagements': return p.totalEngagements
      case 'engagementRate': return p.engagementRate
      case 'date': return new Date(p.publishedAt).getTime()
    }
  }

  const sorted = [...posts].sort((a, b) => {
    const diff = getVal(a, sortCol) - getVal(b, sortCol)
    return sortAsc ? diff : -diff
  })

  function SortTh({ col, children }: { col: SortCol; children: ReactNode }) {
    const active = sortCol === col
    return (
      <th
        className={`text-left text-[9px] uppercase tracking-[0.12em] py-3 px-3 cursor-pointer select-none whitespace-nowrap transition-colors ${active ? 'text-[#0A66C2]' : 'text-[#AAAAAA] hover:text-[#555555]'}`}
        style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}
        onClick={() => handleSort(col)}
      >
        {children}
        <span className={`inline-flex flex-col ml-1 gap-[1px] align-middle ${active ? 'text-[#0A66C2]' : 'text-[#CCCCCC]'}`}>
          <svg width="6" height="4" viewBox="0 0 6 4" fill="currentColor" className={active && sortAsc ? 'opacity-100' : 'opacity-40'}><path d="M3 0L6 4H0L3 0Z"/></svg>
          <svg width="6" height="4" viewBox="0 0 6 4" fill="currentColor" className={active && !sortAsc ? 'opacity-100' : 'opacity-40'}><path d="M3 4L0 0H6L3 4Z"/></svg>
        </span>
      </th>
    )
  }

  if (posts.length === 0) {
    return (
      <div className="bg-white border border-[#E8E4DC] rounded-[8px] p-8 text-center">
        <p className="text-[13px] text-[#AAAAAA]" style={{ fontFamily: 'Inter, sans-serif' }}>No posts found for this period.</p>
      </div>
    )
  }

  return (
    <div className="bg-white border border-[#E8E4DC] rounded-[8px] overflow-hidden">
      <div className="bg-[#111111] rounded-t-[8px] px-5 py-3 flex items-center gap-3">
        <div className="flex items-center justify-center w-5 h-5 rounded bg-[#0A66C2]">
          <LinkedInIcon />
        </div>
        <p className="text-[10px] uppercase tracking-[0.18em] text-[#C8972D] font-bold" style={{ fontFamily: 'Montserrat, sans-serif' }}>Posts Performance</p>
        <span className="text-[10px] text-[#555555] ml-auto" style={{ fontFamily: 'Inter, sans-serif' }}>{posts.length} posts</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8E4DC] bg-[#F8F6F2]">
              <th className="text-left text-[9px] uppercase tracking-[0.12em] text-[#AAAAAA] py-3 px-4 font-semibold" style={{ fontFamily: 'Montserrat, sans-serif', minWidth: '240px' }}>Post</th>
              <SortTh col="date">Date</SortTh>
              <SortTh col="impressions">Impr.</SortTh>
              <SortTh col="clicks">Clicks</SortTh>
              <SortTh col="likes">Likes</SortTh>
              <SortTh col="comments">Comments</SortTh>
              <SortTh col="shares">Shares</SortTh>
              <SortTh col="engagements">Engagements</SortTh>
              <SortTh col="engagementRate">Eng. Rate</SortTh>
            </tr>
          </thead>
          <tbody>
            {sorted.map((post, i) => (
              <tr key={post.id} className={`border-b border-[#F0EEE9] hover:bg-[#FAFAF8] transition-colors ${i % 2 === 0 ? '' : 'bg-[#FCFCFB]'}`}>
                <td className="py-3 px-4">
                  <div className="flex items-start gap-2.5">
                    {post.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={post.imageUrl} alt="" className="w-10 h-10 rounded object-cover shrink-0 bg-[#F0EEE9]" />
                    ) : (
                      <div className="w-10 h-10 rounded bg-[#F0EEE9] shrink-0 flex items-center justify-center">
                        <PostTypeIcon type={post.postType} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[12px] text-[#111111] leading-snug line-clamp-2" style={{ fontFamily: 'Inter, sans-serif' }}>
                        {post.text || '(no text)'}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <PostTypeIcon type={post.postType} />
                        <span className="text-[10px] text-[#AAAAAA] capitalize" style={{ fontFamily: 'Inter, sans-serif' }}>{post.postType}</span>
                        {post.permalink && (
                          <a href={post.permalink} target="_blank" rel="noopener noreferrer" className="text-[10px] text-[#0A66C2] hover:underline ml-1" style={{ fontFamily: 'Inter, sans-serif' }}>View ↗</a>
                        )}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-3 text-[12px] text-[#555555] whitespace-nowrap" style={{ fontFamily: 'Inter, sans-serif' }}>{fmtDate(post.publishedAt)}</td>
                <td className="py-3 px-3 text-[12px] font-semibold text-[#111111] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>{fmtNum(post.impressions)}</td>
                <td className="py-3 px-3 text-[12px] text-[#111111] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>{fmtNum(post.clicks)}</td>
                <td className="py-3 px-3 text-[12px] text-[#111111] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>{fmtNum(post.likes)}</td>
                <td className="py-3 px-3 text-[12px] text-[#111111] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>{fmtNum(post.comments)}</td>
                <td className="py-3 px-3 text-[12px] text-[#111111] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>{fmtNum(post.shares)}</td>
                <td className="py-3 px-3 text-[12px] font-semibold text-[#0A66C2] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>{fmtNum(post.totalEngagements)}</td>
                <td className="py-3 px-3 text-[12px] text-[#111111] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  {post.engagementRate > 0 ? fmtPct(post.engagementRate) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function TrendChart({ daily }: { daily: LinkedInResult['daily'] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || daily.length === 0) return
    let chartInstance: unknown = null
    import('chart.js/auto').then(({ default: Chart }) => {
      if (!canvasRef.current) return
      const labels = daily.map(d => {
        const dt = new Date(d.date)
        return dt.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' })
      })
      chartInstance = new Chart(canvasRef.current, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Impressions',
              data: daily.map(d => d.impressions),
              borderColor: LI_BLUE,
              backgroundColor: `${LI_BLUE}18`,
              fill: true,
              tension: 0.4,
              pointRadius: daily.length > 20 ? 0 : 3,
              borderWidth: 2,
            },
            {
              label: 'Engagements',
              data: daily.map(d => d.engagements),
              borderColor: '#C8972D',
              backgroundColor: 'rgba(200,151,45,0.08)',
              fill: false,
              tension: 0.4,
              pointRadius: daily.length > 20 ? 0 : 3,
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: true, position: 'top', labels: { font: { family: 'Inter', size: 11 }, color: '#888888', boxWidth: 12 } },
            tooltip: { mode: 'index', intersect: false },
          },
          scales: {
            x: { grid: { color: '#F0EEE9' }, ticks: { font: { family: 'Inter', size: 10 }, color: '#AAAAAA', maxRotation: 0, maxTicksLimit: 10 } },
            y: { grid: { color: '#F0EEE9' }, ticks: { font: { family: 'Inter', size: 10 }, color: '#AAAAAA' }, beginAtZero: true },
          },
        },
      })
    })
    return () => {
      if (chartInstance && typeof (chartInstance as { destroy?: () => void }).destroy === 'function') {
        (chartInstance as { destroy: () => void }).destroy()
      }
    }
  }, [daily])

  if (daily.length === 0) return null

  return (
    <div className="bg-white border border-[#E8E4DC] rounded-[8px] p-5 mb-6" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
      <div className="flex items-center justify-between mb-4">
        <p className="text-[10px] uppercase tracking-[0.15em] text-[#AAAAAA] font-semibold" style={{ fontFamily: 'Montserrat, sans-serif' }}>Daily Trend</p>
      </div>
      <div style={{ height: '200px' }}>
        <canvas ref={canvasRef} />
      </div>
    </div>
  )
}

type AiProps = { orgId: string; period: string; summary: LinkedInResult['summary'] }

function AiSummary({ orgId, period, summary }: AiProps) {
  const [text, setText] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [isPrinting, setIsPrinting] = useState(false)

  useEffect(() => {
    const handleBefore = () => setIsPrinting(true)
    const handleAfter = () => setIsPrinting(false)
    window.addEventListener('beforeprint', handleBefore)
    window.addEventListener('afterprint', handleAfter)
    return () => { window.removeEventListener('beforeprint', handleBefore); window.removeEventListener('afterprint', handleAfter) }
  }, [])

  useEffect(() => {
    const prompt = `You are a social media analyst writing a brief LinkedIn performance snapshot for a client report.

Client: ${summary.accountName || 'the client'}
Period: ${period}

LinkedIn Page Metrics:
- Followers: ${fmtNum(summary.followers)} total, +${fmtNum(summary.newFollowersOrganic)} organic new followers
- Impressions: ${fmtNum(summary.impressions)} (${fmtNum(summary.uniqueImpressions)} unique)
- Clicks: ${fmtNum(summary.clicks)}
- Total Engagements: ${fmtNum(summary.totalEngagements)}
- Engagement Rate: ${fmtPct(summary.engagementRate)}
- Likes: ${fmtNum(summary.likes)}, Comments: ${fmtNum(summary.comments)}, Shares: ${fmtNum(summary.shares)}
- Page Views: ${fmtNum(summary.pageViews)}

Write 2–3 short sentences summarising performance. Be direct and professional. No bullet points, no headers, no sign-off. Focus on what the numbers mean for the business.`

    fetch('/api/ai-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    })
      .then(r => r.json())
      .then(d => { setText(d.summary ?? null); setLoading(false) })
      .catch(() => { setLoading(false) })
  }, [orgId, period, summary])

  const fallback = `LinkedIn page data for ${period}. Followers: ${fmtNum(summary.followers)}, Impressions: ${fmtNum(summary.impressions)}, Engagements: ${fmtNum(summary.totalEngagements)}.`

  return (
    <div className="bg-white border border-[#E8E4DC] rounded-[8px] p-5 mb-6" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
      <div className="flex items-center gap-2 mb-3">
        <div className="flex items-center justify-center w-4 h-4 rounded bg-[#0A66C2]" style={{ flexShrink: 0 }}>
          <svg width="8" height="8" viewBox="0 0 24 24" fill="white"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
        </div>
        <p className="text-[10px] uppercase tracking-[0.15em] text-[#AAAAAA] font-semibold" style={{ fontFamily: 'Montserrat, sans-serif' }}>Performance Snapshot</p>
      </div>
      {loading && !isPrinting ? (
        <div className="space-y-2">
          <div className="h-3 bg-[#E8E4DC] rounded animate-pulse w-full" />
          <div className="h-3 bg-[#E8E4DC] rounded animate-pulse w-5/6" />
          <div className="h-3 bg-[#E8E4DC] rounded animate-pulse w-4/6" />
        </div>
      ) : (
        <p className="text-[13px] text-[#444444] leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
          {text ?? fallback}
        </p>
      )}
    </div>
  )
}

export function LinkedInSection({ data, period, orgId }: { data: LinkedInResult; period: string; orgId: string }) {
  const { summary, daily, posts } = data
  const hasData = summary.impressions > 0 || summary.followers > 0 || posts.length > 0

  if (!hasData) {
    return (
      <div className="bg-white border border-[#E8E4DC] rounded-[8px] p-10 text-center">
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#0A66C2]/10 mx-auto mb-4">
          <div className="flex items-center justify-center w-7 h-7 rounded bg-[#0A66C2]"><LinkedInIcon /></div>
        </div>
        <p className="text-[14px] font-semibold text-[#111111] mb-1" style={{ fontFamily: 'Montserrat, sans-serif' }}>No LinkedIn data yet</p>
        <p className="text-[12px] text-[#AAAAAA]" style={{ fontFamily: 'Inter, sans-serif' }}>Data will appear once activity has been recorded for this period.</p>
      </div>
    )
  }

  return (
    <div>
      {/* KPI summary bar */}
      <div className="bg-white border border-[#E8E4DC] rounded-[8px] mb-6 overflow-hidden" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
        <div className="bg-[#111111] rounded-t-[8px] px-6 py-3 flex items-center gap-3">
          <div className="flex items-center justify-center w-5 h-5 rounded bg-[#0A66C2]">
            <LinkedInIcon />
          </div>
          <p className="text-[10px] uppercase tracking-[0.18em] font-bold" style={{ fontFamily: 'Montserrat, sans-serif', color: '#0A66C2' }}>LinkedIn Page · {period}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-x divide-y divide-[#E8E4DC] sm:divide-y-0 lg:divide-y-0">
          {[
            { label: 'Followers', value: fmtNum(summary.followers), sub: summary.newFollowersOrganic > 0 ? `+${fmtNum(summary.newFollowersOrganic)} organic` : undefined },
            { label: 'Impressions', value: fmtNum(summary.impressions) },
            { label: 'Engagement Rate', value: fmtPct(summary.engagementRate), gold: true },
            { label: 'Clicks', value: fmtNum(summary.clicks) },
            { label: 'Total Engagements', value: fmtNum(summary.totalEngagements), green: true },
            { label: 'Page Views', value: fmtNum(summary.pageViews) },
          ].map((item, i) => (
            <div key={item.label} className={`px-5 py-4 ${i >= 3 ? 'border-t border-[#E8E4DC] lg:border-t-0' : ''}`}>
              <p className="text-[9px] uppercase tracking-[0.15em] text-[#AAAAAA] mb-1.5" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>{item.label}</p>
              <p className={`text-[18px] font-bold leading-none ${item.gold ? 'text-[#C8972D]' : item.green ? 'text-emerald-600' : 'text-[#111111]'}`} style={{ fontFamily: 'Montserrat, sans-serif', letterSpacing: '-0.02em' }}>
                {item.value}
              </p>
              {item.sub && <p className="text-[10px] text-[#AAAAAA] mt-1" style={{ fontFamily: 'Inter, sans-serif' }}>{item.sub}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Engagement breakdown KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <KpiCard label="Likes" value={fmtNum(summary.likes)} />
        <KpiCard label="Comments" value={fmtNum(summary.comments)} />
        <KpiCard label="Shares" value={fmtNum(summary.shares)} />
        <KpiCard label="Unique Impressions" value={fmtNum(summary.uniqueImpressions)} />
      </div>

      {/* AI snapshot */}
      <AiSummary orgId={orgId} period={period} summary={summary} />

      {/* Daily trend chart */}
      <TrendChart daily={daily} />

      {/* Posts table */}
      <PostsTable posts={posts} />
    </div>
  )
}
