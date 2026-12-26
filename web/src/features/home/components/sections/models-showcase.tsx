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
import {
  Database,
  Eye,
  Flame,
  ShieldCheck,
  Sparkles,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { getDisplayGroupRatio } from '@/features/pricing/lib/model-helpers'
import { calculateTokenPrice } from '@/features/pricing/lib/price'
import type { PricingModel } from '@/features/pricing/types'
import { useStatus } from '@/hooks/use-status'
import { toIntlLocale } from '@/i18n/languages'
import { cn } from '@/lib/utils'

import type { HomeAccent } from '../../lib/accent'
export type { HomeAccent }

interface ModelsShowcaseProps {
  accent: HomeAccent
  onAccentChange: (accent: HomeAccent) => void
  isAuthenticated?: boolean
}

type ShowcaseRow = {
  id: string
  name: string
  badgeKey?: string
  tagKey?: string
  tagLiteral?: string
  hot?: boolean
  specMax?: string
  speed?: number
  top?: boolean
}

const ABLITERATED_ROWS: ShowcaseRow[] = [
  {
    id: 'glm-5.4-abliterated',
    name: 'GLM 5.4 Abliterated',
    badgeKey: 'NEW',
    hot: true,
  },
  {
    id: 'glm-5.3-abliterated',
    name: 'GLM 5.3 Abliterated',
    tagKey: 'flagship',
    hot: true,
  },
  {
    id: 'glm-5.3-flash-abliterated',
    name: 'GLM 5.3 Flash Abliterated',
    tagKey: 'budget of the family',
  },
  {
    id: 'deepseek-v4.1-flash-abliterated',
    name: 'DeepSeek V4.1 Flash 1214 Abliterated',
    badgeKey: 'NEW',
    tagKey: 'Reads images',
  },
  {
    id: 'deepseek-v4.1-flash-abliterated-fast',
    name: 'DeepSeek V4.1 Flash 1214 Fast Abliterated',
    tagLiteral: '250 tok/s',
    hot: true,
  },
  {
    id: 'kimi-k3.1-pro-abliterated',
    name: 'Kimi K3.1 Pro Abliterated',
    tagKey: 'maximum power',
    hot: true,
  },
  {
    id: 'qwen4-35b-abliterated',
    name: 'Qwen4 35B Abliterated',
    badgeKey: 'NEW',
    tagKey: 'cheapest',
    hot: true,
  },
]

const ORIGINAL_ROWS: ShowcaseRow[] = [
  {
    id: 'deepseek-v4.1-flash-1214',
    name: 'DeepSeek V4.1 Flash 1214',
    tagLiteral: 'Fast',
    hot: true,
    specMax: '128K',
    speed: 170,
  },
  {
    id: 'deepseek-v4.1-flash-fast',
    name: 'DeepSeek V4.1 Flash 1017',
    tagKey: 'fastest of the DeepSeek line',
    hot: true,
    specMax: '256K',
    speed: 200,
  },
  {
    id: 'minimax-m3.1-flash',
    name: 'Minimax M3.1 Flash',
    specMax: '500K',
    speed: 200,
  },
  {
    id: 'qwen4-35b',
    name: 'Qwen4 35B',
    specMax: '65K',
    speed: 120,
  },
  {
    id: 'kimi-k3.1-pro',
    name: 'Kimi K3.1 Pro',
    tagKey: 'maximum power',
    hot: true,
    specMax: '128K',
    speed: 200,
  },
  {
    id: 'kimi-3.1-pro-fast',
    name: 'Kimi K3.1 Pro Fast',
    badgeKey: 'NEW',
    tagKey: 'the fastest',
    hot: true,
    specMax: '128K',
    speed: 300,
    top: true,
  },
  {
    id: 'ergo-1.0',
    name: 'Ergo 1.0',
    tagKey: 'flagship',
    hot: true,
    specMax: '128K',
    speed: 300,
    top: true,
  },
]

const ABLITERATED_HIGHLIGHTS = [
  {
    id: 'glm-5.4-abliterated',
    em: '✨',
    name: 'GLM 5.4 Abliterated',
    descKey: 'Reads images',
  },
  {
    id: 'deepseek-v4.1-flash-abliterated-fast',
    em: '⚡',
    name: 'DeepSeek V4.1 Flash 1214 Fast Abliterated',
    descKey: '250 tok/s, the fastest',
  },
  {
    id: 'glm-5.3-abliterated',
    em: '🔥',
    name: 'GLM 5.3 Abliterated',
    descKey: 'flagship',
  },
  {
    id: 'glm-5.3-flash-abliterated',
    em: '💰',
    name: 'GLM 5.3 Flash Abliterated',
    descKey: 'budget of the family',
  },
  {
    id: 'qwen4-35b-abliterated',
    em: '🎯',
    name: 'Qwen4 35B Abliterated',
    descKey: 'cheapest, best value',
  },
  {
    id: 'kimi-k3.1-pro-abliterated',
    em: '👑',
    name: 'Kimi K3.1 Pro Abliterated',
    descKey: 'maximum power',
  },
]

type ShowcaseFeature = {
  icon: LucideIcon
  titleKey: string
  descKey?: string
  descLiteral?: string
}

const ORIGINAL_FEATURES: ShowcaseFeature[] = [
  {
    icon: Zap,
    titleKey: 'Smart cache',
    descKey: 'Long conversations up to 10× cheaper',
  },
  {
    icon: Eye,
    titleKey: 'Reads images',
    descKey: 'GLM Flash and DeepSeeks',
  },
  {
    icon: Database,
    titleKey: '1 MILLION context',
    descKey: 'tokens in all of them',
  },
]

const ABLITERATED_FEATURES: ShowcaseFeature[] = [
  {
    icon: Zap,
    titleKey: 'Smart cache',
    descKey: 'Long conversations up to 10× cheaper',
  },
  {
    icon: Eye,
    titleKey: 'Reads images',
    descKey: 'GLM Flash and DeepSeeks',
  },
  {
    icon: ShieldCheck,
    titleKey: 'Compatible',
    descKey: 'ChatGPT/Claude apps',
  },
  {
    icon: Database,
    titleKey: '1 MILLION context',
    descKey: 'of tokens',
  },
]

function priceOf(
  model: PricingModel | undefined,
  type: 'input' | 'output' | 'cache'
): number | null {
  if (!model) return null
  const value = calculateTokenPrice(model, type, getDisplayGroupRatio(model))
  return Number.isFinite(value) ? value : null
}

function toStringList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (item): item is string => typeof item === 'string' && item.trim() !== ''
  )
}

function applyShowcaseTag(
  row: ShowcaseRow,
  model: PricingModel | undefined
): ShowcaseRow {
  const label = model?.showcase_tag?.trim()
  if (!label) return row
  return { ...row, tagKey: undefined, tagLiteral: label, hot: true }
}

export function ModelsShowcase(props: ModelsShowcaseProps) {
  const { t, i18n } = useTranslation()
  const { status } = useStatus()
  const { models, isLoading } = usePricingData(true)

  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const currency = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 6,
      }),
    [locale]
  )

  const byName = useMemo(
    () => new Map(models.map((model) => [model.model_name, model])),
    [models]
  )

  const isOriginal = props.accent === 'green'
  const curatedRows = isOriginal ? ORIGINAL_ROWS : ABLITERATED_ROWS
  const boardNames = useMemo(() => {
    const raw = isOriginal
      ? status?.dashboard_models_non_abliterated
      : status?.dashboard_models_abliterated
    return Array.isArray(raw) ? toStringList(raw) : null
  }, [
    isOriginal,
    status?.dashboard_models_abliterated,
    status?.dashboard_models_non_abliterated,
  ])
  const selectedIds = useMemo(
    () => (boardNames ? new Set(boardNames) : null),
    [boardNames]
  )
  const rows = useMemo<ShowcaseRow[]>(() => {
    if (boardNames !== null) {
      const curatedById = new Map(curatedRows.map((row) => [row.id, row]))
      return boardNames.map((name) => {
        const model = byName.get(name)
        const curated = curatedById.get(name)
        if (curated) return applyShowcaseTag(curated, model)
        const label = model?.showcase_tag?.trim()
        return {
          id: name,
          name: model?.display_name?.trim() || name,
          ...(label ? { tagLiteral: label, hot: true } : {}),
        }
      })
    }
    const curatedIds = new Set(curatedRows.map((row) => row.id))
    const extraRows: ShowcaseRow[] = models
      .filter((model) => {
        const abliterated = model.model_name
          .toLowerCase()
          .includes('abliterated')
        return isOriginal ? !abliterated : abliterated
      })
      .filter((model) => !curatedIds.has(model.model_name))
      .map((model) => {
        const label = model.showcase_tag?.trim()
        return {
          id: model.model_name,
          name: model.display_name?.trim() || model.model_name,
          ...(label ? { tagLiteral: label, hot: true } : {}),
        }
      })
      .sort((a, b) => a.name.localeCompare(b.name))
    return [
      ...curatedRows.map((row) => applyShowcaseTag(row, byName.get(row.id))),
      ...extraRows,
    ]
  }, [boardNames, byName, curatedRows, isOriginal, models])
  const availableRows = rows.filter((row) => byName.has(row.id))
  const shownRows =
    boardNames !== null
      ? isLoading && byName.size === 0
        ? rows
        : availableRows
      : availableRows.length > 0
        ? availableRows
        : rows
  const catalogCount =
    boardNames !== null
      ? availableRows.length
      : availableRows.length || rows.length
  const highlights = selectedIds
    ? ABLITERATED_HIGHLIGHTS.filter((item) => selectedIds.has(item.id))
    : ABLITERATED_HIGHLIGHTS

  const maxOutput = Math.max(
    ...shownRows.map((row) => {
      const value = priceOf(byName.get(row.id), 'output')
      return value ?? 0
    }),
    0.0001
  )

  const fmt = (value: number | null) =>
    value === null ? '—' : currency.format(value)

  return (
    <section
      id='modelos'
      className='relative z-10 px-6 pt-4 pb-16 md:pt-6 md:pb-24'
    >
      <div className='mx-auto max-w-[1520px]'>
        {/* Mode switch — também troca o tema da página (laranja ↔ verde) */}
        <div className='mb-8 flex flex-col items-center gap-3'>
          <p className='text-xs font-semibold tracking-[0.2em] text-orange-500 uppercase dark:text-orange-400'>
            {t('Models')}
          </p>
          <div
            role='group'
            aria-label={t('Models')}
            className='border-border/60 bg-muted/20 inline-flex items-center gap-1 rounded-full border p-1'
          >
            <button
              type='button'
              aria-pressed={!isOriginal}
              onClick={() => props.onAccentChange('orange')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-all',
                !isOriginal
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/25'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Flame className='size-4' />
              {t('Abliterated models')}
            </button>
            <button
              type='button'
              aria-pressed={isOriginal}
              onClick={() => props.onAccentChange('green')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-all',
                isOriginal
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-white shadow-lg shadow-emerald-500/25'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Sparkles className='size-4' />
              {t('Original models')}
            </button>
          </div>
        </div>

        {/* Card */}
        <div className='border-border/50 bg-card/40 relative overflow-hidden rounded-3xl border p-6 shadow-2xl md:p-10'>
          {/* accent glow */}
          <div
            aria-hidden
            className='pointer-events-none absolute inset-0 opacity-80'
            style={{
              background: [
                'radial-gradient(42% 55% at 0% 0%, rgba(var(--home-glow-1),0.20) 0%, transparent 65%)',
                'radial-gradient(40% 48% at 100% 100%, rgba(var(--home-glow-1),0.12) 0%, transparent 65%)',
              ].join(', '),
            }}
          />

          {isOriginal && (
            <div className='bg-muted/20 relative -mx-6 -mt-6 mb-6 border-b-2 border-orange-500 px-6 py-2 text-center font-mono text-[10px] font-bold tracking-[0.18em] text-orange-500 uppercase md:-mx-10 md:-mt-10'>
              {t('Original weights · unmodified')} · 300 tok/s · 1M{' '}
              {t('context tokens')}
            </div>
          )}

          <div className='relative grid gap-8 lg:grid-cols-[minmax(0,0.68fr)_minmax(0,1.32fr)] lg:gap-8 xl:gap-12'>
            {/* ---------------- Left column ---------------- */}
            <div className='flex flex-col gap-5'>
              <div className='flex flex-wrap items-center gap-3'>
                <div className='text-lg font-extrabold tracking-[0.14em]'>
                  INFINITE<span className='text-orange-500'>HUB</span>
                </div>
                <span className='inline-flex items-center gap-1.5 rounded-full border border-orange-500/45 bg-orange-500/10 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.13em] text-orange-600 uppercase dark:text-orange-300'>
                  <span aria-hidden>{isOriginal ? '💵' : '🧨'}</span>
                  {isOriginal ? t('Original models') : t('Abliterated models')}
                </span>
              </div>

              <h2 className='text-4xl leading-[0.95] font-extrabold tracking-tight uppercase md:text-5xl'>
                {t('Models')}
                <br />
                <span className='bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent'>
                  {isOriginal
                    ? t('Non-censored models')
                    : t('Without censorship')}
                </span>
              </h2>

              <p className='text-muted-foreground max-w-md text-sm leading-relaxed md:text-[15px]'>
                {isOriginal
                  ? t('Original weights from the manufacturers, unmodified.')
                  : t(
                      'Abliterated models with refusals removed — AI with no refusals, answering everything.'
                    )}
              </p>

              {isOriginal ? (
                <div className='space-y-3'>
                  {ORIGINAL_FEATURES.map((feature) => {
                    const Icon = feature.icon
                    return (
                      <div
                        key={feature.titleKey}
                        className='flex items-center gap-3'
                      >
                        <span className='flex size-8 shrink-0 items-center justify-center rounded-lg border border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-300'>
                          <Icon className='size-4' />
                        </span>
                        <span>
                          <span className='block text-sm font-semibold'>
                            {t(feature.titleKey)}
                          </span>
                          <span className='text-muted-foreground block text-xs'>
                            {feature.descLiteral ?? t(feature.descKey ?? '')}
                          </span>
                        </span>
                      </div>
                    )
                  })}

                  <div className='bg-muted/30 mt-4 flex items-center gap-4 rounded-2xl border border-orange-500/30 px-4 py-3'>
                    <span className='bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-3xl font-extrabold text-transparent'>
                      300
                    </span>
                    <span className='text-xs leading-tight'>
                      <span className='block font-semibold'>
                        tok/s — {t('the fastest in the catalog')}
                      </span>
                      <span className='text-muted-foreground block'>
                        Kimi K3.1 Pro Fast · Ergo 1.0
                      </span>
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  {highlights.length > 0 && (
                    <ul className='space-y-2.5'>
                      {highlights.map((item) => (
                        <li
                          key={item.name}
                          className='flex items-baseline gap-2.5 text-sm'
                        >
                          <span
                            aria-hidden
                            className='w-5 shrink-0 text-center text-base'
                          >
                            {item.em}
                          </span>
                          <span>
                            <strong className='font-semibold'>
                              {item.name}
                            </strong>
                            <span className='text-muted-foreground'>
                              {' '}
                              —{' '}
                              {byName.get(item.id)?.showcase_tag?.trim() ||
                                t(item.descKey)}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
                    {[
                      {
                        v: String(catalogCount),
                        s: '',
                        l: t('models in the catalog'),
                      },
                      { v: '250', s: 'tok/s', l: t('on the fastest model') },
                      { v: '1', s: 'M', l: t('context tokens') },
                      { v: '10', s: '×', l: t('cheaper with cache') },
                    ].map((kpi) => (
                      <div
                        key={kpi.l}
                        className='border-t-2 border-orange-500/40 pt-2'
                      >
                        <div className='text-2xl font-extrabold tracking-tight'>
                          {kpi.v}
                          {kpi.s && (
                            <span className='ml-0.5 text-sm font-bold text-orange-500'>
                              {kpi.s}
                            </span>
                          )}
                        </div>
                        <div className='text-muted-foreground mt-0.5 text-[11px] leading-tight'>
                          {kpi.l}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className='flex flex-wrap items-center gap-3'>
                <Link
                  to={props.isAuthenticated ? '/dashboard' : '/sign-up'}
                  className='inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-110'
                >
                  <span aria-hidden>📱</span>
                  {props.isAuthenticated
                    ? t('Go to Dashboard')
                    : t('Create free account')}
                  <span className='font-mono text-xs opacity-80'>
                    infinitehub.io
                  </span>
                </Link>
                <a
                  href='https://api.infinitehub.io/v1'
                  target='_blank'
                  rel='noopener noreferrer'
                  className='border-border/60 bg-muted/20 inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:border-orange-500/50'
                >
                  <span aria-hidden>🔑</span>
                  {t('Access our API')}
                  <code className='font-mono text-xs opacity-80'>
                    api.infinitehub.io/v1
                  </code>
                </a>
              </div>
            </div>

            {/* ---------------- Right column: pricing panel ---------------- */}
            <div className='border-border/60 bg-background/40 flex min-w-0 flex-col gap-4 rounded-2xl border p-5 md:p-7'>
              <div className='flex flex-wrap items-baseline justify-between gap-2'>
                <h3 className='text-lg font-bold tracking-tight'>
                  {t('Prices per 1M tokens')}
                </h3>
                <span className='text-muted-foreground font-mono text-[10px] tracking-wider uppercase'>
                  {t('USD · input / output / cache')}
                </span>
              </div>

              <div className='overflow-x-auto'>
                <div className='min-w-[600px]'>
                  {/* header */}
                  <div className='text-muted-foreground border-border/50 grid grid-cols-[minmax(0,1fr)_92px_92px_92px_64px] gap-x-4 border-b pb-2 font-mono text-[10px] tracking-wider uppercase'>
                    <span>{t('Model')}</span>
                    <span className='text-right whitespace-nowrap'>
                      {t('Input')}
                    </span>
                    <span className='text-right whitespace-nowrap'>
                      {t('Output')}
                    </span>
                    <span className='text-right whitespace-nowrap'>
                      {t('Cache')}
                    </span>
                    <span className='text-right whitespace-nowrap'>
                      {t('Cost')}
                    </span>
                  </div>

                  {/* rows */}
                  {shownRows.length === 0 && (
                    <div className='text-muted-foreground border-border/30 border-b px-1 py-6 text-center text-xs'>
                      {t('No models selected for this board.')}
                    </div>
                  )}
                  {shownRows.map((row) => {
                    const model = byName.get(row.id)
                    const input = priceOf(model, 'input')
                    const output = priceOf(model, 'output')
                    const cache = priceOf(model, 'cache')

                    return (
                      <div
                        key={row.id}
                        className='border-border/30 grid grid-cols-[minmax(0,1fr)_92px_92px_92px_64px] items-center gap-x-4 border-b py-3 last:border-0'
                      >
                        <div className='min-w-0'>
                          <div className='flex flex-wrap items-center gap-1.5'>
                            <strong className='text-sm font-semibold'>
                              {row.name}
                            </strong>
                            {row.badgeKey && (
                              <span
                                className={cn(
                                  'rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase',
                                  row.badgeKey.toLowerCase() === 'new'
                                    ? 'new-tag-gold'
                                    : 'border-orange-500/40 bg-orange-500/15 text-orange-600 dark:text-orange-300'
                                )}
                              >
                                {t(row.badgeKey)}
                              </span>
                            )}
                          </div>
                          <div className='mt-1 flex flex-wrap items-center gap-1.5'>
                            <code className='text-muted-foreground/70 font-mono text-[10px]'>
                              {row.id}
                            </code>
                            {(row.tagKey || row.tagLiteral) && (
                              <span
                                className={cn(
                                  'rounded border px-1.5 py-0.5 font-mono text-[9px]',
                                  row.hot
                                    ? 'border-orange-500/40 bg-orange-500/10 text-orange-600 dark:text-orange-300'
                                    : 'border-border/40 text-muted-foreground'
                                )}
                              >
                                {row.tagLiteral ?? t(row.tagKey ?? '')}
                              </span>
                            )}
                          </div>
                          {isOriginal && (row.specMax || row.speed) && (
                            <div className='text-muted-foreground mt-1 font-mono text-[10px]'>
                              {t('Context')} 1M
                              {row.specMax
                                ? ` · ${t('Max output')} ${row.specMax}`
                                : ''}
                              {row.speed ? ` · ${row.speed} tok/s` : ''}
                            </div>
                          )}
                        </div>

                        <div className='text-muted-foreground text-right font-mono text-xs whitespace-nowrap tabular-nums'>
                          {fmt(input)}
                        </div>
                        <div className='text-right font-mono text-xs font-medium whitespace-nowrap tabular-nums'>
                          {fmt(output)}
                        </div>
                        <div className='text-right font-mono text-xs font-medium whitespace-nowrap text-orange-500 tabular-nums'>
                          {fmt(cache)}
                        </div>
                        <div className='bg-foreground/10 h-2.5 overflow-hidden rounded-full'>
                          <i
                            className='block h-full rounded-full bg-gradient-to-r from-orange-500/50 to-orange-500'
                            style={{
                              width: `${Math.min(100, Math.max(4, ((output ?? 0) / maxOutput) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {!isOriginal && (
                <div className='border-border/40 grid grid-cols-2 gap-3 border-t pt-4'>
                  {ABLITERATED_FEATURES.map((feature) => {
                    const Icon = feature.icon
                    return (
                      <div
                        key={feature.titleKey}
                        className='flex items-center gap-2.5'
                      >
                        <span className='flex size-8 shrink-0 items-center justify-center rounded-lg border border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-300'>
                          <Icon className='size-4' />
                        </span>
                        <span className='min-w-0'>
                          <span className='block text-xs font-semibold'>
                            {t(feature.titleKey)}
                          </span>
                          <span className='text-muted-foreground block text-[11px] leading-tight'>
                            {feature.descLiteral ?? t(feature.descKey ?? '')}
                          </span>
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}

              <div className='border-border/40 text-muted-foreground flex flex-wrap justify-between gap-2 border-t pt-3 font-mono text-[10px] tracking-wide'>
                <span>
                  {t('Create free account')}:{' '}
                  <b className='font-medium text-orange-500'>infinitehub.io</b>
                </span>
                <span>
                  {t('Access our API')}:{' '}
                  <b className='font-medium text-orange-500'>
                    api.infinitehub.io/v1
                  </b>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
