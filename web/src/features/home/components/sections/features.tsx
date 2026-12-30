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
import {
  Flame,
  LayoutDashboard,
  Plug,
  Receipt,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'

interface FeaturesProps {
  className?: string
}

export function Features(_props: FeaturesProps) {
  const { t } = useTranslation()

  const features = [
    {
      id: 'failover',
      icon: RefreshCw,
      title: t('Redundant infrastructure'),
      desc: t(
        'Our own servers run in redundancy: if a node fails, another takes over automatically and the model stays available. No intervention, no downtime.'
      ),
    },
    {
      id: 'abliterated',
      icon: Flame,
      title: t('Abliterated models'),
      desc: t(
        'GLM, DeepSeek, Qwen4 and Kimi without safety refusals, served directly from our dedicated infrastructure.'
      ),
    },
    {
      id: 'privacy',
      icon: ShieldCheck,
      title: t('Privacy by default'),
      desc: t(
        'Requests are anonymized before forwarding and we keep zero data retention: we do not store the content of your requests or responses.'
      ),
    },
    {
      id: 'billing',
      icon: Receipt,
      title: t('Transparent billing'),
      desc: t(
        'Price per 1M tokens, cache reads at 10% and a full breakdown on every request.'
      ),
    },
    {
      id: 'openai',
      icon: Plug,
      title: t('OpenAI compatible'),
      desc: t(
        'Point any standard client to api.infinitehub.io/v1 and use it with your sk- key.'
      ),
    },
    {
      id: 'dashboard',
      icon: LayoutDashboard,
      title: t('Complete dashboard'),
      desc: t(
        'Balance, detailed per-request logs, token usage and an integrated playground right in the browser.'
      ),
    },
  ]

  return (
    <section className='relative z-10 px-6 py-20 md:py-28'>
      <div className='mx-auto max-w-6xl'>
        <AnimateInView className='mb-12 text-center md:mb-16'>
          <p className='mb-3 text-xs font-semibold tracking-[0.2em] text-orange-500 uppercase dark:text-orange-400'>
            {t('Why InfiniteHub')}
          </p>
          <h2 className='text-2xl font-bold tracking-tight md:text-4xl'>
            {t('Everything you need for')}{' '}
            <span className='bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent'>
              {t('production AI')}
            </span>
          </h2>
          <p className='text-muted-foreground mx-auto mt-4 max-w-2xl text-sm leading-relaxed md:text-base'>
            {t(
              'A gateway built for reliability, speed and full control over your AI costs.'
            )}
          </p>
        </AnimateInView>

        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {features.map((feature, i) => {
            const Icon = feature.icon
            return (
              <AnimateInView
                key={feature.id}
                delay={i * 80}
                animation='fade-up'
                className='group border-border/50 bg-card/40 hover:border-orange-500/40 relative overflow-hidden rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgba(var(--home-glow-1),0.45)]'
              >
                {/* Corner glow */}
                <div
                  aria-hidden
                  className='pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-orange-500/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100'
                />
                <div className='mb-4 inline-flex size-11 items-center justify-center rounded-xl border border-orange-500/20 bg-gradient-to-br from-orange-500/15 to-amber-400/10 text-orange-500 dark:text-orange-400'>
                  <Icon className='size-5' strokeWidth={1.75} />
                </div>
                <h3 className='mb-2 text-base font-semibold'>
                  {feature.title}
                </h3>
                <p className='text-muted-foreground text-sm leading-relaxed'>
                  {feature.desc}
                </p>
              </AnimateInView>
            )
          })}
        </div>
      </div>
    </section>
  )
}
