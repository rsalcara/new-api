/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Flame } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Skeleton } from '@/components/ui/skeleton'
import { useSystemConfig } from '@/hooks/use-system-config'
import { BRAND_NAME } from '@/lib/constants'

type AuthLayoutProps = {
  children: React.ReactNode
}

const MODEL_CHIPS = ['GLM-5.3', 'Claude', 'GPT', 'Gemini', 'DeepSeek', 'MiMo'] as const

export function AuthLayout({ children }: AuthLayoutProps) {
  const { t } = useTranslation()
  const { systemName, logo, loading } = useSystemConfig()
  const currentYear = new Date().getFullYear()

  return (
    <div className='bg-background text-foreground relative grid min-h-svh lg:grid-cols-[1.05fr_1fr]'>
      {/* Left brand panel (desktop) */}
      <aside className='border-border/40 relative hidden flex-col justify-between overflow-hidden border-r p-10 lg:flex xl:p-14'>
        <div
          aria-hidden
          className='pointer-events-none absolute inset-0 opacity-80 dark:opacity-60'
          style={{
            background: [
              'radial-gradient(ellipse 60% 50% at 12% 8%, rgba(249,115,22,0.30) 0%, transparent 65%)',
              'radial-gradient(ellipse 45% 40% at 88% 22%, rgba(245,158,11,0.22) 0%, transparent 70%)',
              'radial-gradient(ellipse 50% 40% at 50% 100%, rgba(234,88,12,0.16) 0%, transparent 70%)',
            ].join(', '),
          }}
        />
        <div
          aria-hidden
          className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_30%,black_20%,transparent_100%)] bg-[size:4rem_4rem] opacity-[0.07]'
        />

        <Link
          to='/'
          className='relative flex w-fit items-center gap-3 transition-opacity hover:opacity-85'
        >
          <div className='relative size-10 shrink-0'>
            {loading ? (
              <Skeleton className='absolute inset-0 rounded-xl' />
            ) : (
              <img
                src={logo}
                alt={t('Logo')}
                className='size-10 rounded-xl object-contain'
              />
            )}
          </div>
          {loading ? (
            <Skeleton className='h-5 w-28' />
          ) : (
            <span className='text-lg font-semibold tracking-tight'>
              {systemName}
            </span>
          )}
        </Link>

        <div className='relative max-w-lg space-y-5'>
          <div className='inline-flex items-center gap-1.5 rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-[11px] font-medium text-orange-600 dark:text-orange-300'>
            <span className='relative flex size-1.5'>
              <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75' />
              <span className='relative inline-flex size-1.5 rounded-full bg-orange-500' />
            </span>
            {t('Unified AI API')}
          </div>

          <h1 className='text-4xl leading-[1.08] font-bold tracking-tight xl:text-5xl'>
            {t('One endpoint.')}
            <br />
            <span className='bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent'>
              {t('Every model.')}
            </span>
          </h1>

          <p className='text-muted-foreground max-w-md text-sm leading-relaxed md:text-base'>
            {t(
              'Abliterated, GLM, Claude, GPT, Gemini and MiMo models behind a single OpenAI-compatible API. Automatic failover, transparent per-token billing and a complete dashboard.'
            )}
          </p>

          <div className='flex flex-wrap gap-2'>
            <span className='flex items-center gap-1.5 rounded-full border border-orange-500/60 bg-gradient-to-r from-orange-500/25 via-amber-400/20 to-orange-500/25 px-3.5 py-1.5 text-xs font-semibold text-orange-600 shadow-[0_0_18px_-6px_rgba(249,115,22,0.7)] dark:text-orange-300'>
              <Flame className='size-3.5' />
              Abliterated
            </span>
            {MODEL_CHIPS.map((model) => (
              <span
                key={model}
                className='border-border/40 bg-muted/15 text-foreground/80 flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium'
              >
                <span className='size-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-400' />
                {model}
              </span>
            ))}
          </div>

          <div className='border-border/60 overflow-hidden rounded-2xl border bg-[#0e0e11] shadow-2xl'>
            <div className='border-border/50 flex items-center gap-1.5 border-b px-4 py-2.5'>
              <span className='size-2.5 rounded-full bg-red-500/70' />
              <span className='size-2.5 rounded-full bg-amber-400/70' />
              <span className='size-2.5 rounded-full bg-emerald-500/70' />
              <span className='text-foreground/40 ml-2 font-mono text-[10px] tracking-wider uppercase'>
                chat/completions
              </span>
            </div>
            <pre className='text-foreground/80 overflow-x-auto px-4 py-3 font-mono text-[11.5px] leading-relaxed'>
{`curl https://api.infinitehub.io/v1/chat/completions \\
  -H "Authorization: Bearer sk-••••" \\
  -d '{"model":"deepseek-v4.1-flash-abliterated",
       "messages":[{"role":"user","content":"oi"}]}'`}
            </pre>
          </div>
        </div>

        <p className='text-muted-foreground/60 relative text-xs'>
          &copy; {currentYear} {BRAND_NAME}. {t('footer.defaultCopyright')}
        </p>
      </aside>

      {/* Right: form */}
      <main className='relative flex min-h-svh flex-col'>
        {/* Mobile brand header */}
        <div className='relative z-10 flex items-center justify-between p-4 lg:hidden'>
          <Link to='/' className='flex items-center gap-2.5'>
            <div className='relative size-8 shrink-0'>
              {loading ? (
                <Skeleton className='absolute inset-0 rounded-lg' />
              ) : (
                <img
                  src={logo}
                  alt={t('Logo')}
                  className='size-8 rounded-lg object-contain'
                />
              )}
            </div>
            {loading ? (
              <Skeleton className='h-4 w-24' />
            ) : (
              <span className='text-sm font-semibold tracking-tight'>
                {systemName}
              </span>
            )}
          </Link>
          <Link
            to='/'
            className='text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs transition-colors'
          >
            <ArrowLeft className='size-3.5' />
            infinitehub.io
          </Link>
        </div>

        <div className='flex flex-1 items-center justify-center px-4 py-10 sm:px-8'>
          <div className='w-full max-w-[420px]'>{children}</div>
        </div>
      </main>
    </div>
  )
}
