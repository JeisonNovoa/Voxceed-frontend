import { useEffect, useState } from 'react'
import { Download, GraduationCap, Lock } from 'lucide-react'

import api from '../services/api'
import AppLayout from '../components/AppLayout'
import { Button, PageHeader } from '../components/ui'
import { cn } from '../lib/cn'

interface Certificate {
  code: string
  name: string
  description: string
  xp_required: number
  unlocked: boolean
}

interface CertificatesResponse {
  current_xp: number
  certificates: Certificate[]
}

export default function CertificatesPage() {
  const [data, setData] = useState<CertificatesResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get<CertificatesResponse>('/certificates/')
      .then((r) => setData(r.data))
      .finally(() => setLoading(false))
  }, [])

  const handleDownload = async (code: string) => {
    try {
      const res = await api.get(`/certificates/${code}/download`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `voxceed-certificate-${code}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch {
      alert('Could not download certificate. Please try again.')
    }
  }

  return (
    <AppLayout>
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            Certificates <GraduationCap className="h-6 w-6 text-primary-400" />
          </span>
        }
        subtitle={
          loading ? (
            'Loading…'
          ) : (
            <>
              Earn certificates as you grow your English. You have{' '}
              <span className="font-medium text-primary-300">{data?.current_xp.toLocaleString() ?? 0} XP</span>.
            </>
          )
        }
      />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-28" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {data?.certificates.map((cert) => (
            <CertificateCard
              key={cert.code}
              cert={cert}
              currentXp={data.current_xp}
              onDownload={() => handleDownload(cert.code)}
            />
          ))}
        </div>
      )}
    </AppLayout>
  )
}

function CertificateCard({
  cert,
  currentXp,
  onDownload,
}: {
  cert: Certificate
  currentXp: number
  onDownload: () => void
}) {
  const progress = Math.min(100, (currentXp / cert.xp_required) * 100)

  return (
    <div
      className={cn(
        'rounded-2xl border-2 p-5 transition-all',
        cert.unlocked ? 'border-primary-500/40 bg-primary-500/10' : 'border-white/5 bg-surface-800',
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-xl',
                cert.unlocked ? 'bg-primary-500/20 text-primary-300' : 'bg-white/5 text-gray-500',
              )}
            >
              {cert.unlocked ? <GraduationCap className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            </span>
            <h3 className="font-semibold">{cert.name}</h3>
          </div>
          <p className="mt-2 text-sm text-gray-400">{cert.description}</p>

          {!cert.unlocked && (
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-xs text-gray-500">
                <span>
                  {currentXp.toLocaleString()} / {cert.xp_required.toLocaleString()} XP
                </span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-900">
                <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>

        {cert.unlocked && (
          <Button size="sm" onClick={onDownload} className="whitespace-nowrap">
            <Download className="h-4 w-4" /> PDF
          </Button>
        )}
      </div>
    </div>
  )
}
