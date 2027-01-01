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
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, EyeOff, Server, ShieldCheck, Trash2 } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { getPricing } from '@/features/pricing/api'
import { cn } from '@/lib/utils'

/** Used when the catalog cannot be read, so the strip never renders empty. */
const FALLBACK_MODELS = [
  'deepseek-v4.1-flash-abliterated',
  'deepseek-v4.1-flash-abliterated-fast',
  'glm-5.3-abliterated',
  'glm-5.3-flash-abliterated',
  'glm-5.4-abliterated',
  'kimi-k3.1-pro-abliterated',
  'qwen4-35b-abliterated',
]

/** Models served from our own catalog, read from the public pricing list. */
function useServedModels(): string[] {
  const { data } = useQuery({
    queryKey: ['pricing'],
    queryFn: getPricing,
    staleTime: 5 * 60 * 1000,
  })

  return useMemo(() => {
    const names = (data?.data ?? [])
      .map((model) => model.model_name)
      .filter((name) => name.includes('abliterated'))
    if (names.length === 0) return FALLBACK_MODELS
    return [...new Set(names)].sort()
  }, [data])
}

/**
 * Cycles through the served models, so the summary shows what actually runs
 * instead of a static label.
 */
function ServedModelsTicker() {
  const { t } = useTranslation()
  const models = useServedModels()
  const shouldReduceMotion = useReducedMotion()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (models.length <= 1) return
    const id = window.setInterval(
      () => setIndex((current) => (current + 1) % models.length),
      2600
    )
    return () => window.clearInterval(id)
  }, [models.length])

  const current = models[index % models.length]

  return (
    <div className='border-border/40 mt-4 flex flex-wrap items-center justify-center gap-2 border-t pt-3'>
      <span className='text-muted-foreground text-xs'>{t('Models served')}</span>
      <span className='inline-flex min-w-[16rem] items-center justify-center rounded-lg border border-orange-500/30 bg-orange-500/10 px-2.5 py-1'>
        {shouldReduceMotion ? (
          <span className='font-mono text-xs'>{current}</span>
        ) : (
          <AnimatePresence mode='wait'>
            <motion.span
              key={current}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className='font-mono text-xs'
            >
              {current}
            </motion.span>
          </AnimatePresence>
        )}
      </span>
    </div>
  )
}

/**
 * Visual summary of how a request travels, shown above the privacy policy
 * text. Every claim here mirrors the policy itself, so the summary never
 * promises more than the document below it.
 */
export function PrivacyModel() {
  const { t } = useTranslation()

  const pillars = [
    {
      icon: Server,
      title: t('Own infrastructure'),
      body: t('Gateway, dashboard and database run on InfiniteHub servers.'),
    },
    {
      icon: EyeOff,
      title: t('Anonymized on every request'),
      body: t(
        'No request leaves our infrastructure with an account identifier or IP address.'
      ),
    },
    {
      icon: Trash2,
      title: t('Zero retention'),
      body: t(
        'Prompts and responses are not stored: they exist only while the request is processed.'
      ),
    },
    {
      icon: ShieldCheck,
      title: t('No training on your data'),
      body: t('We do not use your content to train, tune or develop models.'),
    },
  ]

  return (
    <section className='mb-10 space-y-6'>
      <div className='space-y-2'>
        <p className='text-xs font-semibold tracking-[0.2em] text-orange-500 uppercase dark:text-orange-400'>
          {t('Privacy model')}
        </p>
        <h2 className='text-2xl font-bold tracking-tight md:text-3xl'>
          {t('One API. One privacy standard.')}
        </h2>
        <p className='text-muted-foreground text-sm leading-relaxed'>
          {t(
            'Every request is processed and delivered by our own infrastructure, always anonymized and never retained.'
          )}
        </p>
      </div>

      <div className='grid gap-3 sm:grid-cols-2'>
        {pillars.map((pillar) => (
          <div
            key={pillar.title}
            className='border-border/50 bg-card/40 rounded-2xl border p-4'
          >
            <div className='flex items-start gap-3'>
              <span className='flex size-9 shrink-0 items-center justify-center rounded-xl border border-orange-500/20 bg-gradient-to-br from-orange-500/15 to-amber-400/10 text-orange-500 dark:text-orange-400'>
                <pillar.icon className='size-4' aria-hidden='true' />
              </span>
              <div className='min-w-0 space-y-1'>
                <p className='text-sm font-semibold'>{pillar.title}</p>
                <p className='text-muted-foreground text-sm leading-relaxed'>
                  {pillar.body}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className='border-border/50 bg-card/40 rounded-2xl border p-4'>
        <div className='flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4'>
          <FlowNode label={t('You')} />
          <ArrowRight
            aria-hidden='true'
            className='text-muted-foreground/50 mx-auto size-4 rotate-90 sm:rotate-0'
          />
          <FlowNode
            label='InfiniteHub'
            caption={t('processes, anonymizes and delivers')}
            highlighted
          />
        </div>
        <ServedModelsTicker />
      </div>
    </section>
  )
}

function FlowNode(props: {
  label: string
  caption?: string
  highlighted?: boolean
}) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl border px-3 py-2.5 text-center',
        props.highlighted
          ? 'border-orange-500/40 bg-orange-500/10'
          : 'border-border/50 bg-background/60'
      )}
    >
      <span className='font-mono text-[11px] font-semibold tracking-wider uppercase'>
        {props.label}
      </span>
      {props.caption ? (
        <span className='text-muted-foreground text-[11px] leading-tight'>
          {props.caption}
        </span>
      ) : null}
    </div>
  )
}
