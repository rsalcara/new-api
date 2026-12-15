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
import { Flame, Sparkles } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { QUOTA_TYPE_VALUES } from '@/features/pricing/constants'
import { calculateTokenPrice } from '@/features/pricing/lib/price'
import type { PricingModel, PriceType } from '@/features/pricing/types'
import { useStatus } from '@/hooks/use-status'
import { toIntlLocale } from '@/i18n/languages'
import { getLobeIcon } from '@/lib/lobe-icon'
import { cn } from '@/lib/utils'

type ParsedModelMeta = {
  context: string | null
  maxOutput: string | null
  speed: string | null
  quantization: string | null
  modalities: string | null
  available: boolean
}

const MODALITY_TRANSLATIONS: Record<string, string> = {
  texto: 'Text',
  imagem: 'Image',
  imagens: 'Images',
  áudio: 'Audio',
  audio: 'Audio',
  vídeo: 'Video',
  video: 'Video',
  arquivo: 'File',
  arquivos: 'Files',
  documento: 'Document',
  documentos: 'Documents',
}

const QUANTIZATION_PATTERN =
  /\b(NVFP4|MXFP4|MXFP8|FP8|FP4|INT8|INT4|BF16|FP16|AWQ|GPTQ)\b/i

function localizeModalities(raw: string, language: string): string {
  if (!language.toLowerCase().startsWith('en')) return raw.trim()
  return raw
    .split(/\s*(?:,|\be\b|\band\b)\s*/i)
    .map((part) => {
      const key = part.trim().toLowerCase()
      return MODALITY_TRANSLATIONS[key] ?? part.trim()
    })
    .filter(Boolean)
    .join(', ')
}

function formatTokenCount(value: number | undefined): string | null {
  if (!value || !Number.isFinite(value) || value <= 0) return null
  if (value >= 1_000_000) {
    const millions = value / 1_000_000
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`
  }
  if (value >= 1_000) {
    const thousands = value / 1_000
    return `${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}K`
  }
  return String(value)
}

function parseModelMeta(model: PricingModel, language: string): ParsedModelMeta {
  const description = model.description ?? ''

  const contextMatch = description.match(
    /(?:Contexto|Context)\s+(\d+(?:[.,]\d+)?\s*[KkMm]?)/i
  )
  const maxOutputMatch = description.match(
    /(?:Saída(?:\s+máx)?|Max output)\s+(\d+(?:[.,]\d+)?\s*[KkMm]?)/i
  )
  const speedMatch = description.match(/(\d+(?:[.,]\d+)?)\s*tok\/s/i)
  const quantizationMatch =
    description.match(/(?:Quantização|Quantization)\s+([^\s·.,]+)/i) ??
    description.match(QUANTIZATION_PATTERN)
  const modalitiesMatch = description.match(
    /(?:Entrada|Input|Modalities):\s*([^·.]+)/i
  )

  const context =
    contextMatch?.[1]?.replace(/\s+/g, '') ??
    formatTokenCount(model.context_length)
  const maxOutput =
    maxOutputMatch?.[1]?.replace(/\s+/g, '') ??
    formatTokenCount(model.max_output_tokens)
  const speed = speedMatch ? `${speedMatch[1]} tok/s` : null
  const quantization = quantizationMatch
    ? quantizationMatch[1].toUpperCase()
    : null

  let modalities: string | null = null
  if (modalitiesMatch) {
    modalities = localizeModalities(modalitiesMatch[1], language)
  } else if (model.input_modalities?.length) {
    modalities = model.input_modalities
      .map((item) => item.charAt(0).toUpperCase() + item.slice(1))
      .join(', ')
  }

  const available = !/indispon[ií]vel|unavailable|offline/i.test(description)

  return { context, maxOutput, speed, quantization, modalities, available }
}

function ModelRow(props: {
  model: PricingModel
  priceFormatter: Intl.NumberFormat
  meta: ParsedModelMeta
  availableLabel: string
  unavailableLabel: string
}) {
  const { model, priceFormatter, meta } = props
  const iconKey = model.vendor_icon || model.icon
  const icon = iconKey ? getLobeIcon(iconKey, 16) : null
  const isRequestPriced = model.quota_type === QUOTA_TYPE_VALUES.REQUEST

  const formatPrice = (type: PriceType) => {
    if (isRequestPriced) return '—'
    const value = calculateTokenPrice(model, type, 1)
    return Number.isFinite(value) ? priceFormatter.format(value) : '—'
  }

  return (
    <tr className='border-border/60 hover:bg-muted/30 border-t transition-colors'>
      <td className='px-3 py-2.5 sm:px-4'>
        <div className='flex min-w-0 items-center gap-2'>
          <span className='bg-muted flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-md'>
            {icon ?? (
              <span className='text-muted-foreground text-[11px] font-semibold'>
                {model.model_name.charAt(0).toUpperCase()}
              </span>
            )}
          </span>
          <span
            className='truncate text-xs font-medium'
            title={model.model_name}
          >
            {model.model_name}
          </span>
        </div>
      </td>
      <td className='px-2 py-2.5 text-right font-mono text-xs whitespace-nowrap'>
        {formatPrice('input')}
      </td>
      <td className='px-2 py-2.5 text-right font-mono text-xs whitespace-nowrap'>
        {formatPrice('output')}
      </td>
      <td className='px-2 py-2.5 text-right font-mono text-xs whitespace-nowrap'>
        {formatPrice('cache')}
      </td>
      <td className='px-2 py-2.5 text-right font-mono text-xs whitespace-nowrap'>
        {meta.context ?? '—'}
      </td>
      <td className='text-muted-foreground px-2 py-2.5 text-xs whitespace-nowrap'>
        {meta.modalities ?? '—'}
      </td>
      <td className='px-2 py-2.5 text-right font-mono text-xs whitespace-nowrap'>
        {meta.speed ?? '—'}
      </td>
      <td className='px-2 py-2.5 text-right font-mono text-xs whitespace-nowrap'>
        {meta.maxOutput ?? '—'}
      </td>
      <td className='px-2 py-2.5 font-mono text-xs whitespace-nowrap'>
        {meta.quantization ?? '—'}
      </td>
      <td className='px-3 py-2.5 whitespace-nowrap sm:px-4'>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium',
            meta.available
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : 'border-destructive/30 bg-destructive/10 text-destructive'
          )}
        >
          <span
            className={cn(
              'size-1.5 rounded-full',
              meta.available ? 'bg-emerald-500' : 'bg-destructive'
            )}
            aria-hidden='true'
          />
          {meta.available ? props.availableLabel : props.unavailableLabel}
        </span>
      </td>
    </tr>
  )
}

function ModelsTableCard(props: {
  title: string
  description: string
  tone: 'orange' | 'green'
  models: PricingModel[]
  locale: string
}) {
  const { t } = useTranslation()
  const isOrange = props.tone === 'orange'
  const Icon = isOrange ? Flame : Sparkles
  const availableLabel = t('Available')
  const unavailableLabel = t('Unavailable')
  const priceFormatter = useMemo(
    () =>
      new Intl.NumberFormat(props.locale, {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 4,
      }),
    [props.locale]
  )

  return (
    <div className='bg-card overflow-hidden rounded-2xl border shadow-xs'>
      <div
        className={cn(
          'flex flex-wrap items-center gap-3 border-b px-4 py-3 sm:px-5',
          isOrange
            ? 'border-orange-500/20 bg-orange-500/[0.04]'
            : 'border-emerald-500/20 bg-emerald-500/[0.04]'
        )}
      >
        <span
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-lg border',
            isOrange
              ? 'border-orange-500/30 bg-orange-500/10 text-orange-500'
              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
          )}
        >
          <Icon className='size-4' aria-hidden='true' />
        </span>
        <div className='min-w-0'>
          <h3 className='text-sm font-semibold'>{props.title}</h3>
          <p className='text-muted-foreground text-xs'>{props.description}</p>
        </div>
        <span className='text-muted-foreground ml-auto rounded-md border px-2 py-0.5 text-xs'>
          {props.models.length}
        </span>
      </div>

      <div className='overflow-x-auto'>
        <table className='w-full min-w-[960px] table-fixed border-collapse text-sm'>
          <thead>
            <tr className='text-muted-foreground border-b text-[10px] tracking-wide uppercase'>
              <th className='w-[24%] px-3 py-2.5 text-left font-medium sm:px-4'>
                {t('Model')}
              </th>
              <th className='w-[7.5%] px-2 py-2.5 text-right font-medium'>
                {t('Input')}
              </th>
              <th className='w-[7.5%] px-2 py-2.5 text-right font-medium'>
                {t('Output')}
              </th>
              <th className='w-[9.5%] px-2 py-2.5 text-right font-medium'>
                {t('Cached input')}
              </th>
              <th className='w-[6%] px-2 py-2.5 text-right font-medium'>
                {t('Context')}
              </th>
              <th className='w-[10%] px-2 py-2.5 text-left font-medium'>
                {t('Modalities')}
              </th>
              <th className='w-[8%] px-2 py-2.5 text-right font-medium'>
                {t('Speed')}
              </th>
              <th className='w-[7%] px-2 py-2.5 text-right font-medium'>
                {t('Max output')}
              </th>
              <th className='w-[8%] px-2 py-2.5 text-left font-medium'>
                {t('Quantization')}
              </th>
              <th className='w-[12.5%] px-3 py-2.5 text-left font-medium sm:px-4'>
                {t('Status')}
              </th>
            </tr>
          </thead>
          <tbody>
            {props.models.map((model) => (
              <ModelRow
                key={model.model_name}
                model={model}
                priceFormatter={priceFormatter}
                meta={parseModelMeta(model, props.locale)}
                availableLabel={availableLabel}
                unavailableLabel={unavailableLabel}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className='text-muted-foreground border-t px-4 py-2 text-right text-[11px] sm:px-5'>
        {t('Prices in USD per 1M tokens')}
      </div>
    </div>
  )
}

export function DashboardModelsPanel() {
  const { t, i18n } = useTranslation()
  const { status } = useStatus()
  const { models } = usePricingData(true)

  const selectedNames = useMemo(() => {
    const raw = status?.dashboard_models
    if (!Array.isArray(raw)) return []
    return raw.filter((item): item is string => typeof item === 'string')
  }, [status?.dashboard_models])

  const selectedModels = useMemo(() => {
    if (selectedNames.length === 0 || models.length === 0) return []
    const byName = new Map(models.map((model) => [model.model_name, model]))
    const seen = new Set<string>()
    const result: PricingModel[] = []
    for (const name of selectedNames) {
      const model = byName.get(name)
      if (model && !seen.has(name)) {
        seen.add(name)
        result.push(model)
      }
    }
    return result
  }, [models, selectedNames])

  const abliterated = useMemo(
    () =>
      selectedModels.filter((model) =>
        model.model_name.toLowerCase().includes('abliterated')
      ),
    [selectedModels]
  )

  const nonAbliterated = useMemo(
    () =>
      selectedModels.filter(
        (model) => !model.model_name.toLowerCase().includes('abliterated')
      ),
    [selectedModels]
  )

  if (abliterated.length === 0 && nonAbliterated.length === 0) return null

  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language) || 'en-US'

  return (
    <div className='flex flex-col gap-4'>
      {abliterated.length > 0 && (
        <ModelsTableCard
          title={t('Abliterated models')}
          description={t('Refusals removed from the weights.')}
          tone='orange'
          models={abliterated}
          locale={locale}
        />
      )}
      {nonAbliterated.length > 0 && (
        <ModelsTableCard
          title={t('Non-abliterated models')}
          description={t(
            'Original weights from the manufacturers, unmodified.'
          )}
          tone='green'
          models={nonAbliterated}
          locale={locale}
        />
      )}
    </div>
  )
}
