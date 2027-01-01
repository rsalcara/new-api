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
import { useId, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import type { PricingModel } from '@/features/pricing/types'
import { toIntlLocale } from '@/i18n/languages'

import {
  priceOf,
  useShowcaseBoard,
  type ShowcaseBoard,
  type ShowcaseRow,
} from '../../lib/showcase-models'

type TokenMix = {
  id: string
  labelKey: string
  /** Input tokens per output token. */
  inputPerOutput: number
  /** Share of the input tokens billed as cache reads. */
  cacheShare: number
}

const TOKEN_MIXES: TokenMix[] = [
  {
    id: 'agent-cached',
    labelKey: 'Agent context · 90% cached',
    inputPerOutput: 10,
    cacheShare: 0.9,
  },
  {
    id: 'agent-fresh',
    labelKey: 'Agent context · no cache',
    inputPerOutput: 10,
    cacheShare: 0,
  },
  {
    id: 'balanced',
    labelKey: 'Balanced chat · no cache',
    inputPerOutput: 1,
    cacheShare: 0,
  },
  {
    id: 'long-output',
    labelKey: 'Long output · 1 in : 4 out',
    inputPerOutput: 0.25,
    cacheShare: 0,
  },
]

/** Range accepted by the credit field, in USD of credit. */
const CREDIT_MIN = 1
const CREDIT_MAX = 1_000_000
const DEFAULT_CREDIT = '10'

type SimulatorOption = {
  id: string
  name: string
  board: ShowcaseBoard
  model: PricingModel
}

function buildOptions(
  rows: ShowcaseRow[],
  byName: Map<string, PricingModel>,
  board: ShowcaseBoard
): SimulatorOption[] {
  return rows
    .map((row) => ({ row, model: byName.get(row.id) }))
    .filter(
      (entry): entry is { row: ShowcaseRow; model: PricingModel } =>
        Boolean(entry.model)
    )
    .filter(
      ({ model }) =>
        model.quota_type === 0 &&
        priceOf(model, 'input') !== null &&
        priceOf(model, 'output') !== null
    )
    .map(({ row, model }) => ({ id: row.id, name: row.name, board, model }))
}

/**
 * "How far does my credit go?" — the same models the showcase exposes, priced
 * from the live catalog, with a token mix and a credit amount.
 */
export function CreditSimulator() {
  const { t, i18n } = useTranslation()
  const abliterated = useShowcaseBoard('abliterated')
  const original = useShowcaseBoard('original')

  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const numberFormat = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }),
    [locale]
  )

  const abliteratedOptions = useMemo(
    () =>
      buildOptions(
        abliterated.availableRows,
        abliterated.byName,
        'abliterated'
      ),
    [abliterated.availableRows, abliterated.byName]
  )
  const originalOptions = useMemo(
    () => buildOptions(original.availableRows, original.byName, 'original'),
    [original.availableRows, original.byName]
  )
  const options = useMemo(
    () => [...abliteratedOptions, ...originalOptions],
    [abliteratedOptions, originalOptions]
  )

  const [modelId, setModelId] = useState('')
  const [creditText, setCreditText] = useState(DEFAULT_CREDIT)
  const [mixId, setMixId] = useState(TOKEN_MIXES[0].id)
  const creditInputId = useId()

  /**
   * The typed amount, or null when it is outside the simulated range. The
   * budget is only rendered for a valid amount, so a half-typed or cleared
   * field never shows a number that does not match what the visitor sees.
   */
  const credit = useMemo(() => {
    const parsed = Number(creditText)
    if (!Number.isFinite(parsed)) return null
    if (parsed < CREDIT_MIN || parsed > CREDIT_MAX) return null
    return parsed
  }, [creditText])

  const selected = useMemo(
    () => options.find((option) => option.id === modelId) ?? options[0],
    [options, modelId]
  )
  const mix = TOKEN_MIXES.find((item) => item.id === mixId) ?? TOKEN_MIXES[0]

  const budget = useMemo(() => {
    if (!selected) return null
    const input = priceOf(selected.model, 'input')
    const output = priceOf(selected.model, 'output')
    if (input === null || output === null) return null
    const cache = priceOf(selected.model, 'cache') ?? input
    const effectiveInput =
      (1 - mix.cacheShare) * input + mix.cacheShare * cache
    const costPerOutputToken =
      (mix.inputPerOutput * effectiveInput + output) / 1_000_000
    if (!Number.isFinite(costPerOutputToken) || costPerOutputToken <= 0) {
      return null
    }
    const outputPerDollar = 1 / costPerOutputToken
    return {
      inputPerDollar: mix.inputPerOutput * outputPerDollar,
      outputPerDollar,
    }
  }, [selected, mix])

  const formatTokens = (tokens: number) => {
    const millions = tokens / 1_000_000
    if (millions >= 1000) return `${numberFormat.format(millions / 1000)} B`
    if (millions >= 0.01) return `${numberFormat.format(millions)} M`
    return `${numberFormat.format(tokens / 1000)} K`
  }

  const isLoading =
    abliterated.isLoading || original.isLoading || options.length === 0

  return (
    <section id='simulador' className='relative z-10 px-6 pb-16 md:pb-24'>
      <div className='mx-auto max-w-[1520px]'>
        <p className='text-xs font-semibold tracking-[0.2em] text-orange-500 uppercase dark:text-orange-400'>
          {t('Inference per dollar')}
        </p>
        <h2 className='mt-3 text-3xl font-extrabold tracking-tight md:text-4xl'>
          {t('See how far your credit can go.')}
        </h2>
        <p className='text-muted-foreground mt-3 max-w-3xl text-sm leading-relaxed md:text-base'>
          {t(
            'Compare token budgets by model, credit amount and workload mix.'
          )}{' '}
          <Link
            to='/pricing'
            className='text-orange-600 underline underline-offset-2 dark:text-orange-400'
          >
            {t('See the full price list')}
          </Link>
          .
        </p>
        <p className='text-muted-foreground mt-2 font-mono text-xs'>
          {t(
            'Estimate · published base rates, before discounts or promotions'
          )}
        </p>

        <div className='mt-8 grid gap-4 md:grid-cols-3'>
          <label className='block'>
            <span className='text-muted-foreground mb-2 block text-sm font-medium'>
              {t('Model')}
            </span>
            <select
              className='border-border/60 bg-background w-full rounded-xl border px-4 py-3 text-sm'
              value={selected?.id ?? ''}
              onChange={(event) => setModelId(event.target.value)}
              disabled={options.length === 0}
            >
              {abliteratedOptions.length > 0 && (
                <optgroup label={t('Abliterated models')}>
                  {abliteratedOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </optgroup>
              )}
              {originalOptions.length > 0 && (
                <optgroup label={t('Original models')}>
                  {originalOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </label>

          <div>
            <label
              className='text-muted-foreground mb-2 block text-sm font-medium'
              htmlFor={creditInputId}
            >
              {t('Credit amount')}
            </label>
            <div className='border-border/60 bg-background focus-within:border-orange-500/60 focus-within:ring-2 focus-within:ring-orange-500/20 flex items-center gap-2 rounded-xl border px-4 py-3'>
              <span className='text-muted-foreground shrink-0 text-sm font-medium'>
                US$
              </span>
              <input
                className='w-full min-w-0 bg-transparent text-sm outline-none'
                id={creditInputId}
                type='number'
                inputMode='decimal'
                min={CREDIT_MIN}
                max={CREDIT_MAX}
                step='any'
                value={creditText}
                onChange={(event) => setCreditText(event.target.value)}
                aria-invalid={credit === null}
              />
            </div>
          </div>

          <label className='block'>
            <span className='text-muted-foreground mb-2 block text-sm font-medium'>
              {t('Token mix')}
            </span>
            <select
              className='border-border/60 bg-background w-full rounded-xl border px-4 py-3 text-sm'
              value={mix.id}
              onChange={(event) => setMixId(event.target.value)}
            >
              {TOKEN_MIXES.map((item) => (
                <option key={item.id} value={item.id}>
                  {t(item.labelKey)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className='border-border/50 bg-card/40 mt-6 rounded-2xl border p-6'>
          {isLoading || !budget ? (
            <p className='text-muted-foreground text-sm'>
              {t('Loading the price list...')}
            </p>
          ) : (
            <>
              <p className='text-muted-foreground text-sm'>
                {mix.cacheShare > 0
                  ? t(
                      'Assumes {{inputs}} input tokens per output token and that {{cache}}% of inputs are recognized as cache reads. The actual number of cache hits may vary.',
                      {
                        inputs: numberFormat.format(mix.inputPerOutput),
                        cache: numberFormat.format(mix.cacheShare * 100),
                      }
                    )
                  : t('Assumes {{inputs}} input tokens per output token.', {
                      inputs: numberFormat.format(mix.inputPerOutput),
                    })}
              </p>

              {credit === null ? (
                <p className='mt-4 text-sm font-medium text-orange-600 dark:text-orange-400'>
                  {t('Enter an amount between US$ {{min}} and US$ {{max}}.', {
                    min: numberFormat.format(CREDIT_MIN),
                    max: numberFormat.format(CREDIT_MAX),
                  })}
                </p>
              ) : (
                <>
                  <p className='mt-4 text-lg font-bold'>
                    {t('US$ {{amount}} of credit · one-time use', {
                      amount: numberFormat.format(credit),
                    })}
                  </p>

                  <div className='mt-4 grid gap-6 md:grid-cols-2'>
                    <div>
                      <p className='text-muted-foreground text-sm'>
                        {t('Approximate tokens per dollar paid')}
                      </p>
                      <p className='mt-1 text-2xl font-extrabold tracking-tight md:text-3xl'>
                        {t('Input {{input}} + Output {{output}}', {
                          input: formatTokens(budget.inputPerDollar),
                          output: formatTokens(budget.outputPerDollar),
                        })}
                      </p>
                    </div>
                    <div>
                      <p className='text-muted-foreground text-sm'>
                        {t('Approximate budget for this credit')}
                      </p>
                      <p className='mt-1 text-2xl font-extrabold tracking-tight md:text-3xl'>
                        {t('Input {{input}} + Output {{output}}', {
                          input: formatTokens(budget.inputPerDollar * credit),
                          output: formatTokens(budget.outputPerDollar * credit),
                        })}
                      </p>
                    </div>
                  </div>
                </>
              )}

              <p className='text-muted-foreground mt-5 border-t border-border/40 pt-4 text-sm leading-relaxed'>
                {t(
                  'Usage estimate: these numbers are approximate. We cannot guarantee that this amount of credit will yield exactly this volume; actual consumption varies with request size, cache hits, rounding and the rates in effect at the time.'
                )}
              </p>
            </>
          )}
        </div>

        <p className='text-muted-foreground mt-4 text-sm'>
          {t('Model access requires available credit and readiness for use.')}
        </p>

        <details className='mt-4'>
          <summary className='cursor-pointer text-sm font-semibold'>
            {t('Assumptions and availability')}
          </summary>
          <div className='text-muted-foreground mt-3 max-w-4xl space-y-3 text-sm leading-relaxed'>
            <p>
              {t(
                'Estimates are in USD before applicable taxes. Input and output prices are the ones published in the model square; cache tokens are part of the input.'
              )}
            </p>
            <p>
              {t(
                'These are aggregate budgets for all requests, not a single request context window or a throughput promise. Rounding and per-request billing can change the final value.'
              )}
            </p>
            <p>
              {t(
                'These estimates do not grant credit and do not guarantee model capacity. Consumption is governed by your account rate.'
              )}
            </p>
          </div>
        </details>
      </div>
    </section>
  )
}
