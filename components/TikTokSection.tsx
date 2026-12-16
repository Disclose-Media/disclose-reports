'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { TikTokResult, TikTokVideo } from '@/lib/tiktok'

function fmtNum(n: number, decimals = 0) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString('en-NZ', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

function fmtPct(n: number) {
  return `${(n * 100).toFixed(1)}%`
}

function fmtSeconds(s: number) {
  if (!s) return '—'
  if (s < 60) return `${s.toFixed(1)}s`
  const m = Math.floor(s / 60)
  const rem = (s % 60).toFixed(0)
  return `${m}m ${rem}s`
}

function fmtDate(iso: string) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso.split('T')[0]
  return d.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })
}

function TikTokIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.3 6.3 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.11a8.16 8.16 0 004.77 1.52V7.19a4.84 4.84 0 01-1-.5z"/>
    </svg>
  )
}

type SortCol = 'views' | 'reach' | 'likes' | 'comments' | 'shares' | 'newFollowers' | 'avgTimeWatched' | 'fullWatchRate' | 'date'

function VideosTable({ videos }: { videos: TikTokVideo[] }) {
  const [sortCol, setSortCol] = useState<SortCol>('views')
  const [sortAsc, setSortAsc] = useState(false)

  function handleSort(col: SortCol) {
    if (sortCol === col) setSortAsc(a => !a)
    else { setSortCol(col); setSortAsc(false) }
  }

  function getVal(v: TikTokVideo, col: SortCol): number {
    switch (col) {
      case 'views': return v.views
      case 'reach': return v.reach
      case 'likes': return v.likes
      case 'comments': return v.comments
      case 'shares': return v.shares
      case 'newFollowers': return v.newFollowers
      case 'avgTimeWatched': return v.avgTimeWatched
      case 'fullWatchRate': return v.fullWatchRate
      case 'date': return new Date(v.publishedAt).getTime()
    }
  }

  const sorted = [...videos].sort((a, b) => {
    const diff = getVal(a, sortCol) - getVal(b, sortCol)
    return sortAsc ? diff : -diff
  })

  function SortTh({ col, children }: { col: SortCol; children: ReactNode }) {
    const active = sortCol === col
    return (
      <th
        className={`text-left text-[9px] uppercase tracking-[0.12em] py-3 px-3 cursor-pointer select-none whitespace-nowrap transition-colors ${active ? 'text-[#111111]' : 'text-[#AAAAAA] hover:text-[#555555]'}`}
        style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}
        onClick={() => handleSort(col)}
      >
        {children}
        <span className={`inline-flex flex-col ml-1 gap-[1px] align-middle ${active ? 'text-[#111111]' : 'text-[#CCCCCC]'}`}>
          <svg width="6" height="4" viewBox="0 0 6 4" fill="currentColor" className={active && sortAsc ? 'opacity-100' : 'opacity-40'}><path d="M3 0L6 4H0L3 0Z"/></svg>
          <svg width="6" height="4" viewBox="0 0 6 4" fill="currentColor" className={active && !sortAsc ? 'opacity-100' : 'opacity-40'}><path d="M3 4L0 0H6L3 4Z"/></svg>
        </span>
      </th>
    )
  }

  if (videos.length === 0) {
    return (
      <div className="bg-white border border-[#E8E4DC] rounded-[8px] p-8 text-center">
        <p className="text-[13px] text-[#AAAAAA]" style={{ fontFamily: 'Inter, sans-serif' }}>No videos found for this period.</p>
      </div>
    )
  }

  return (
    <div className="bg-white border border-[#E8E4DC] rounded-[8px] overflow-hidden">
      <div className="bg-[#111111] rounded-t-[8px] px-5 py-3 flex items-center gap-3">
        <div className="flex items-center justify-center w-5 h-5 rounded bg-black">
          <TikTokIcon />
        </div>
        <p className="text-[10px] uppercase tracking-[0.18em] text-[#C8972D] font-bold" style={{ fontFamily: 'Montserrat, sans-serif' }}>Videos Performance</p>
        <span className="text-[10px] text-[#555555] ml-auto" style={{ fontFamily: 'Inter, sans-serif' }}>{videos.length} videos</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8E4DC] bg-[#F8F6F2]">
              <th className="text-left text-[9px] uppercase tracking-[0.12em] text-[#AAAAAA] py-3 px-4 font-semibold" style={{ fontFamily: 'Montserrat, sans-serif', minWidth: '240px' }}>Video</th>
              <SortTh col="date">Date</SortTh>
              <SortTh col="views">Views</SortTh>
              <SortTh col="reach">Reach</SortTh>
              <SortTh col="likes">Likes</SortTh>
              <SortTh col="comments">Comments</SortTh>
              <SortTh col="shares">Shares</SortTh>
              <SortTh col="newFollowers">New Follows</SortTh>
              <SortTh col="avgTimeWatched">Avg Watch</SortTh>
              <SortTh col="fullWatchRate">Full Watch%</SortTh>
            </tr>
          </thead>
          <tbody>
            {sorted.map((video, i) => (
              <tr key={video.id} className={`border-b border-[#F0EEE9] hover:bg-[#FAFAF8] transition-colors ${i % 2 === 0 ? '' : 'bg-[#FCFCFB]'}`}>
                <td className="py-3 px-4">
                  <div className="flex items-start gap-2.5">
                    {video.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={video.thumbnailUrl} alt="" className="w-10 h-14 rounded object-cover shrink-0 bg-[#F0EEE9]" />
                    ) : (
                      <div className="w-10 h-14 rounded bg-[#111111] shrink-0 flex items-center justify-center">
                        <TikTokIcon />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[12px] text-[#111111] leading-snug line-clamp-2" style={{ fontFamily: 'Inter, sans-serif' }}>
                        {video.caption || '(no caption)'}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        {video.duration > 0 && (
                          <span className="text-[10px] text-[#AAAAAA]" style={{ fontFamily: 'Inter, sans-serif' }}>{fmtSeconds(video.duration)}</span>
                        )}
                        {video.shareUrl && (
                          <a href={video.shareUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] text-[#555555] hover:text-black hover:underline" style={{ fontFamily: 'Inter, sans-serif' }}>View ↗</a>
                        )}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-3 text-[12px] text-[#555555] whitespace-nowrap" style={{ fontFamily: 'Inter, sans-serif' }}>{fmtDate(video.publishedAt)}</td>
                <td className="py-3 px-3 text-[12px] font-semibold text-[#111111] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>{fmtNum(video.views)}</td>
                <td className="py-3 px-3 text-[12px] text-[#111111] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>{fmtNum(video.reach)}</td>
                <td className="py-3 px-3 text-[12px] text-[#111111] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>{fmtNum(video.likes)}</td>
                <td className="py-3 px-3 text-[12px] text-[#111111] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>{fmtNum(video.comments)}</td>
                <td className="py-3 px-3 text-[12px] text-[#111111] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>{fmtNum(video.shares)}</td>
                <td className="py-3 px-3 text-[12px] font-semibold text-emerald-700 text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>{fmtNum(video.newFollowers)}</td>
                <td className="py-3 px-3 text-[12px] text-[#111111] text-right whitespace-nowrap" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  {video.avgTimeWatched > 0 ? fmtSeconds(video.avgTimeWatched) : '—'}
                </td>
                <td className="py-3 px-3 text-[12px] font-semibold text-[#C8972D] text-right" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                  {video.fullWatchRate > 0 ? fmtPct(video.fullWatchRate) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function TrendChart({ daily }: { daily: TikTokResult['daily'] }) {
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
              label: 'Video Views',
              data: daily.map(d => d.videoViews),
              borderColor: '#111111',
              backgroundColor: 'rgba(0,0,0,0.06)',
              fill: true,
              tension: 0.4,
              pointRadius: daily.length > 20 ? 0 : 3,
              borderWidth: 2,
            },
            {
              label: 'Reached Audience',
              data: daily.map(d => d.reachedAudience),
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
      <p className="text-[10px] uppercase tracking-[0.15em] text-[#AAAAAA] font-semibold mb-4" style={{ fontFamily: 'Montserrat, sans-serif' }}>Daily Trend</p>
      <div style={{ height: '200px' }}>
        <canvas ref={canvasRef} />
      </div>
    </div>
  )
}

type AiProps = { accountId: string; period: string; summary: TikTokResult['summary'] }

function AiSummary({ accountId, period, summary }: AiProps) {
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
    const prompt = `You are a social media analyst writing a brief TikTok performance snapshot for a client report.

Client: ${summary.accountName || 'the client'} (@${summary.username || 'unknown'})
Period: ${period}

TikTok Account Metrics:
- Followers: ${fmtNum(summary.totalFollowers)} total, net ${summary.netNewFollowers >= 0 ? '+' : ''}${fmtNum(summary.netNewFollowers)} this period
- Video Views: ${fmtNum(summary.videoViews)}
- Reached Audience: ${fmtNum(summary.reachedAudience)}
- Engaged Audience: ${fmtNum(summary.engagedAudience)}
- Likes: ${fmtNum(summary.likes)}, Comments: ${fmtNum(summary.comments)}, Shares: ${fmtNum(summary.shares)}
- Profile Views: ${fmtNum(summary.profileViews)}

Write 2–3 short sentences summarising performance. Be direct and professional. No bullet points, no headers, no sign-off. Focus on what the numbers mean for the business.`

    fetch('/api/ai-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    })
      .then(r => r.json())
      .then(d => { setText(d.summary ?? null); setLoading(false) })
      .catch(() => { setLoading(false) })
  }, [accountId, period, summary])

  const fallback = `TikTok performance for ${period}. Views: ${fmtNum(summary.videoViews)}, Followers: ${fmtNum(summary.totalFollowers)}, Engaged Audience: ${fmtNum(summary.engagedAudience)}.`

  return (
    <div className="bg-white border border-[#E8E4DC] rounded-[8px] p-5 mb-6" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
      <div className="flex items-center gap-2 mb-3">
        <div className="flex items-center justify-center w-4 h-4 rounded bg-black" style={{ flexShrink: 0 }}>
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

export function TikTokSection({ data, period, accountId }: { data: TikTokResult; period: string; accountId: string }) {
  const { summary, daily, videos } = data
  const hasData = summary.videoViews > 0 || summary.totalFollowers > 0 || videos.length > 0

  if (!hasData) {
    return (
      <div className="bg-white border border-[#E8E4DC] rounded-[8px] p-10 text-center">
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-black/10 mx-auto mb-4">
          <div className="flex items-center justify-center w-7 h-7 rounded bg-black"><TikTokIcon /></div>
        </div>
        <p className="text-[14px] font-semibold text-[#111111] mb-1" style={{ fontFamily: 'Montserrat, sans-serif' }}>No TikTok data yet</p>
        <p className="text-[12px] text-[#AAAAAA]" style={{ fontFamily: 'Inter, sans-serif' }}>Data will appear once activity has been recorded for this period.</p>
      </div>
    )
  }

  return (
    <div>
      {/* KPI summary bar */}
      <div className="bg-white border border-[#E8E4DC] rounded-[8px] mb-6 overflow-hidden" style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
        <div className="bg-[#111111] rounded-t-[8px] px-6 py-3 flex items-center gap-3">
          <div className="flex items-center justify-center w-5 h-5 rounded bg-black border border-[#333]">
            <TikTokIcon />
          </div>
          <p className="text-[10px] uppercase tracking-[0.18em] font-bold text-white" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            TikTok{summary.username ? ` · @${summary.username}` : ''} · {period}
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-x divide-y divide-[#E8E4DC] sm:divide-y-0 lg:divide-y-0">
          {[
            { label: 'Followers', value: fmtNum(summary.totalFollowers), sub: `net ${summary.netNewFollowers >= 0 ? '+' : ''}${fmtNum(summary.netNewFollowers)} this period` },
            { label: 'Video Views', value: fmtNum(summary.videoViews), gold: true },
            { label: 'Reached Audience', value: fmtNum(summary.reachedAudience) },
            { label: 'Likes', value: fmtNum(summary.likes) },
            { label: 'Comments', value: fmtNum(summary.comments) },
            { label: 'Shares', value: fmtNum(summary.shares) },
          ].map((item, i) => (
            <div key={item.label} className={`px-5 py-4 ${i >= 3 ? 'border-t border-[#E8E4DC] lg:border-t-0' : ''}`}>
              <p className="text-[9px] uppercase tracking-[0.15em] text-[#AAAAAA] mb-1.5" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>{item.label}</p>
              <p className={`text-[18px] font-bold leading-none ${item.gold ? 'text-[#C8972D]' : 'text-[#111111]'}`} style={{ fontFamily: 'Montserrat, sans-serif', letterSpacing: '-0.02em' }}>
                {item.value}
              </p>
              {item.sub && <p className="text-[10px] text-[#AAAAAA] mt-1" style={{ fontFamily: 'Inter, sans-serif' }}>{item.sub}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Engaged Audience', value: fmtNum(summary.engagedAudience), green: true },
          { label: 'Profile Views', value: fmtNum(summary.profileViews) },
          { label: 'Videos Posted', value: String(videos.length) },
          { label: 'Net New Followers', value: `${summary.netNewFollowers >= 0 ? '+' : ''}${fmtNum(summary.netNewFollowers)}`, green: summary.netNewFollowers > 0 },
        ].map(item => (
          <div key={item.label} className="bg-white border border-[#E8E4DC] rounded-[8px] p-4">
            <p className="text-[9px] uppercase tracking-[0.15em] text-[#AAAAAA] mb-2" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>{item.label}</p>
            <p className={`text-[22px] font-bold tracking-tight leading-none ${item.green ? 'text-emerald-600' : 'text-[#111111]'}`} style={{ fontFamily: 'Montserrat, sans-serif', letterSpacing: '-0.02em' }}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* AI snapshot */}
      <AiSummary accountId={accountId} period={period} summary={summary} />

      {/* Daily trend */}
      <TrendChart daily={daily} />

      {/* Videos table */}
      <VideosTable videos={videos} />
    </div>
  )
}
