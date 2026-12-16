import Link from 'next/link'
import { CLIENTS } from '@/lib/clients'
import { getAccountSummary } from '@/lib/meta'
import { getGoogleAdsData } from '@/lib/google-ads'

async function ClientCard({ client }: { client: (typeof CLIENTS)[0] }) {
  let summary = null
  let googleSummary = null
  try {
    if (client.type === 'paid' && client.accountId) {
      summary = await getAccountSummary(client.accountId)
    }
    if (client.type === 'google' && client.googleAdsId) {
      googleSummary = await getGoogleAdsData(client.googleAdsId).catch(() => null)
    }
  } catch {}

  const typeLabel =
    client.type === 'organic' ? 'Organic Social' :
    client.type === 'google' ? 'Google Ads' :
    client.type === 'linkedin' ? 'LinkedIn' :
    client.type === 'tiktok' ? 'TikTok' :
    'Meta Paid Ads'

  return (
    <Link
      href={`/client/${client.id}`}
      className="group block bg-white border border-[#E8E4DC] rounded-[8px] p-5 hover:border-[#C8972D] hover:shadow-[0_4px_24px_rgba(200,151,45,0.08)] transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0 pr-3">
          <p
            className="font-bold text-[#111111] text-sm group-hover:text-[#C8972D] transition-colors truncate"
            style={{ fontFamily: 'Montserrat, sans-serif', letterSpacing: '-0.01em' }}
          >
            {client.name}
          </p>
          <p className="text-[11px] text-[#AAAAAA] mt-0.5" style={{ fontFamily: 'Inter, sans-serif' }}>
            {typeLabel}
            {client.hasLeadGen && ' · Lead Gen'}
          </p>
        </div>
        <span className={`shrink-0 text-[10px] px-2.5 py-1 rounded-full font-semibold tracking-wide ${
          client.status === 'active'
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            : 'bg-[#F0EEE9] text-[#AAAAAA] border border-[#E8E4DC]'
        }`} style={{ fontFamily: 'Inter, sans-serif' }}>
          {client.status}
        </span>
      </div>

      {/* Gold rule */}
      <div className="h-px bg-[#E8E4DC] mb-4" />

      {client.type === 'linkedin' ? (
        <div className="flex items-center gap-2 py-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#0A66C2" className="shrink-0">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
          </svg>
          <span className="text-[11px] text-[#888888]" style={{ fontFamily: 'Inter, sans-serif' }}>
            LinkedIn Page Insights · via Windsor
          </span>
        </div>
      ) : client.type === 'tiktok' ? (
        <div className="flex items-center gap-2 py-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#000000" className="shrink-0">
            <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.3 6.3 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.11a8.16 8.16 0 004.77 1.52V7.19a4.84 4.84 0 01-1-.5z"/>
          </svg>
          <span className="text-[11px] text-[#888888]" style={{ fontFamily: 'Inter, sans-serif' }}>
            TikTok Organic · via Windsor
          </span>
        </div>
      ) : client.type === 'organic' ? (
        <div className="flex items-center gap-2 py-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#1877F2" className="shrink-0">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
          <span className="text-[11px] text-[#888888]" style={{ fontFamily: 'Inter, sans-serif' }}>
            Facebook Page Insights · via Windsor
          </span>
        </div>
      ) : client.type === 'google' ? (
        googleSummary ? (
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-[9px] text-[#AAAAAA] uppercase tracking-[0.15em] mb-1" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>Spend</p>
              <p className="text-sm font-bold text-[#C8972D]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                ${googleSummary.summary.spend.toLocaleString('en-NZ', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </p>
            </div>
            <div>
              <p className="text-[9px] text-[#AAAAAA] uppercase tracking-[0.15em] mb-1" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>Clicks</p>
              <p className="text-sm font-semibold text-[#111111]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                {googleSummary.summary.clicks.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-[9px] text-[#AAAAAA] uppercase tracking-[0.15em] mb-1" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>CTR</p>
              <p className="text-sm font-semibold text-[#111111]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                {googleSummary.summary.ctr.toFixed(2)}%
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 py-1">
            <span className="text-[11px] text-[#888888]" style={{ fontFamily: 'Inter, sans-serif' }}>Google Ads · via Windsor</span>
          </div>
        )
      ) : summary ? (
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-[9px] text-[#AAAAAA] uppercase tracking-[0.15em] mb-1" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>Spend</p>
            <p className="text-sm font-bold text-[#C8972D]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              ${parseFloat(summary.amount_spent || '0').toLocaleString('en-NZ', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </p>
          </div>
          <div>
            <p className="text-[9px] text-[#AAAAAA] uppercase tracking-[0.15em] mb-1" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>Impr.</p>
            <p className="text-sm font-semibold text-[#111111]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {parseInt(summary.impressions || '0').toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[9px] text-[#AAAAAA] uppercase tracking-[0.15em] mb-1" style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}>CTR</p>
            <p className="text-sm font-semibold text-[#111111]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              {parseFloat(summary.ctr || '0').toFixed(2)}%
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <div className="h-2 w-10 bg-[#E8E4DC] rounded animate-pulse mb-2" />
              <div className="h-4 w-14 bg-[#E8E4DC] rounded animate-pulse" />
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center justify-end">
        <span className="text-[10px] text-[#AAAAAA] group-hover:text-[#C8972D] transition-colors flex items-center gap-1" style={{ fontFamily: 'Inter, sans-serif' }}>
          View report
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="translate-x-0 group-hover:translate-x-0.5 transition-transform">
            <path d="M2 5h6M5.5 2.5L8 5l-2.5 2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </span>
      </div>
    </Link>
  )
}

export default function HomePage() {
  const paidClients = CLIENTS.filter((c) => c.type === 'paid' && c.status === 'active')
  const organicClients = CLIENTS.filter((c) => c.type === 'organic' && c.status === 'active')
  const googleOnlyClients = CLIENTS.filter((c) => c.type === 'google' && c.status === 'active')
  const linkedinClients = CLIENTS.filter((c) => c.type === 'linkedin' && c.status === 'active')
  const tiktokClients = CLIENTS.filter((c) => c.type === 'tiktok' && c.status === 'active')

  return (
    <div className="min-h-screen bg-[#F8F6F2]">
      {/* Page hero — dark */}
      <div className="bg-[#111111] px-8 py-8">
        <p
          className="text-[10px] uppercase tracking-[0.18em] mb-2"
          style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600, color: '#C8972D' }}
        >
          Performance Intelligence
        </p>
        <h1
          className="text-[26px] font-extrabold text-white leading-tight"
          style={{ fontFamily: 'Montserrat, sans-serif', letterSpacing: '-0.02em' }}
        >
          Client Dashboards
        </h1>
        <p className="text-[13px] text-[#888888] mt-1.5" style={{ fontFamily: 'Inter, sans-serif' }}>
          Select a client to view their live performance report
        </p>
      </div>

      {/* Thin gold rule */}
      <div style={{ height: '2px', background: 'linear-gradient(90deg, #C8972D 0%, rgba(200,151,45,0.2) 100%)' }} />

      <main className="px-8 py-10 max-w-6xl">
        {/* Paid clients */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <div style={{ width: '2px', height: '16px', background: '#C8972D', borderRadius: '1px' }} />
            <h2
              className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#888888]"
              style={{ fontFamily: 'Montserrat, sans-serif' }}
            >
              Paid Media
            </h2>
            <span className="text-[10px] text-[#AAAAAA] bg-white border border-[#E8E4DC] px-2 py-0.5 rounded-full" style={{ fontFamily: 'Inter, sans-serif' }}>
              {paidClients.length} clients
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {paidClients.map((client) => (
              <ClientCard key={client.id} client={client} />
            ))}
          </div>
        </div>

        {/* Organic clients */}
        {organicClients.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <div style={{ width: '2px', height: '16px', background: '#C8972D', borderRadius: '1px' }} />
              <h2
                className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#888888]"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                Organic Social Media
              </h2>
              <span className="text-[10px] text-[#AAAAAA] bg-white border border-[#E8E4DC] px-2 py-0.5 rounded-full" style={{ fontFamily: 'Inter, sans-serif' }}>
                {organicClients.length} clients
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {organicClients.map((client) => (
                <ClientCard key={client.id} client={client} />
              ))}
            </div>
          </div>
        )}

        {/* Google Ads clients */}
        {googleOnlyClients.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <div style={{ width: '2px', height: '16px', background: '#C8972D', borderRadius: '1px' }} />
              <h2 className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#888888]" style={{ fontFamily: 'Montserrat, sans-serif' }}>Google Ads</h2>
              <span className="text-[10px] text-[#AAAAAA] bg-white border border-[#E8E4DC] px-2 py-0.5 rounded-full" style={{ fontFamily: 'Inter, sans-serif' }}>{googleOnlyClients.length} clients</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {googleOnlyClients.map((client) => <ClientCard key={client.id} client={client} />)}
            </div>
          </div>
        )}

        {/* LinkedIn clients */}
        {linkedinClients.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <div style={{ width: '2px', height: '16px', background: '#0A66C2', borderRadius: '1px' }} />
              <h2 className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#888888]" style={{ fontFamily: 'Montserrat, sans-serif' }}>LinkedIn</h2>
              <span className="text-[10px] text-[#AAAAAA] bg-white border border-[#E8E4DC] px-2 py-0.5 rounded-full" style={{ fontFamily: 'Inter, sans-serif' }}>{linkedinClients.length} clients</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {linkedinClients.map((client) => <ClientCard key={client.id} client={client} />)}
            </div>
          </div>
        )}

        {/* TikTok clients */}
        {tiktokClients.length > 0 && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div style={{ width: '2px', height: '16px', background: '#000000', borderRadius: '1px' }} />
              <h2 className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#888888]" style={{ fontFamily: 'Montserrat, sans-serif' }}>TikTok</h2>
              <span className="text-[10px] text-[#AAAAAA] bg-white border border-[#E8E4DC] px-2 py-0.5 rounded-full" style={{ fontFamily: 'Inter, sans-serif' }}>{tiktokClients.length} clients</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {tiktokClients.map((client) => <ClientCard key={client.id} client={client} />)}
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#E8E4DC] px-8 py-5 mt-4">
        <span className="text-[10px] text-[#AAAAAA] uppercase tracking-[0.15em]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
          Disclose Media · Confidential Reporting
        </span>
      </footer>
    </div>
  )
}
