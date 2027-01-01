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
  Copy,
  FileText,
  Flame,
  Image as ImageIcon,
  ShieldCheck,
  Sparkles,
  Type,
  Video,
  Volume2,
  Zap,
} from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { QUOTA_TYPE_VALUES } from '@/features/pricing/constants'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { isDynamicPricingModel } from '@/features/pricing/lib/dynamic-price'
import { calculateTokenPrice } from '@/features/pricing/lib/price'
import type { PricingModel, PriceType } from '@/features/pricing/types'
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard'
import { useStatus } from '@/hooks/use-status'
import { toIntlLocale } from '@/i18n/languages'
import { getLobeIcon } from '@/lib/lobe-icon'
import { cn } from '@/lib/utils'

type ModalityKey = 'text' | 'image' | 'audio' | 'video' | 'file'

type ParsedModelMeta = {
  context: string | null
  maxOutput: string | null
  speed: string | null
  quantization: string | null
  modalities: ModalityKey[]
  available: boolean
}

const MODALITY_ALIASES: Record<string, ModalityKey> = {
  texto: 'text',
  text: 'text',
  imagem: 'image',
  imagens: 'image',
  image: 'image',
  images: 'image',
  áudio: 'audio',
  audio: 'audio',
  áudios: 'audio',
  audios: 'audio',
  vídeo: 'video',
  video: 'video',
  vídeos: 'video',
  videos: 'video',
  arquivo: 'file',
  arquivos: 'file',
  file: 'file',
  files: 'file',
  documento: 'file',
  documentos: 'file',
  document: 'file',
  documents: 'file',
}

const MODALITY_LABEL_KEYS: Record<ModalityKey, string> = {
  text: 'Text',
  image: 'Image',
  audio: 'Audio',
  video: 'Video',
  file: 'File',
}

const MODALITY_ICONS = {
  text: Type,
  image: ImageIcon,
  audio: Volume2,
  video: Video,
  file: FileText,
} as const

const QUANTIZATION_PATTERN =
  /\b(NVFP4|MXFP4|MXFP8|FP8|FP4|INT8|INT4|BF16|FP16|AWQ|GPTQ)\b/i

type ModelBadgeTone = 'red' | 'amber' | 'orange'

type ModelTagBadge = {
  label: string
  tone: ModelBadgeTone
  icon?: boolean
  isNew?: boolean
}

const MODEL_TOKEN_NAMES: Record<string, string> = {
  glm: 'GLM',
  gpt: 'GPT',
  ai: 'AI',
  api: 'API',
  deepseek: 'DeepSeek',
  minimax: 'Minimax',
  qwen: 'Qwen',
  kimi: 'Kimi',
  claude: 'Claude',
  gemini: 'Gemini',
  llama: 'Llama',
  mistral: 'Mistral',
  abliterated: 'Abliterated',
  moe: 'MoE',
  vl: 'VL',
}

const MODEL_BADGE_TONE_CLASSES: Record<ModelBadgeTone, string> = {
  red: 'border-red-500/30 bg-red-500/15 text-red-500 dark:text-red-400',
  amber:
    'border-amber-500/35 bg-amber-500/15 text-amber-600 dark:text-amber-400',
  orange:
    'border-orange-500/35 bg-orange-500/15 text-orange-600 dark:text-orange-400',
}

function humanizeModelName(modelName: string): string {
  return modelName
    .split(/[-_]+/)
    .filter(Boolean)
    .map((token) => {
      const lower = token.toLowerCase()
      if (Object.prototype.hasOwnProperty.call(MODEL_TOKEN_NAMES, lower)) {
        return MODEL_TOKEN_NAMES[lower]
      }
      if (/^v\d/i.test(token)) return `V${token.slice(1)}`
      if (/^\d/i.test(token)) {
        return token.replace(
          /^(\d+(?:\.\d+)?)([a-z]+)$/i,
          (_m, num, unit) => `${num}${String(unit).toUpperCase()}`
        )
      }
      if (/^[a-z]\d+[a-z]$/i.test(token)) return token.toUpperCase()
      return token.charAt(0).toUpperCase() + token.slice(1)
    })
    .join(' ')
}

function parseModelTagBadges(raw?: string): ModelTagBadge[] {
  if (!raw) return []
  return raw
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 3)
    .map((label) => {
      const normalized = label.toLowerCase()
      const isNew = normalized === 'new'
      const isNumeric = /^\d+$/.test(label)
      const isUltra = /ultra/i.test(label)
      const isFast = /fast/i.test(label)
      return {
        label,
        tone: isNumeric ? 'red' : isUltra ? 'orange' : 'amber',
        icon: !isNumeric && (isFast || isUltra),
        isNew,
      }
    })
}

function normalizeModality(raw: string): ModalityKey | null {
  const key = raw.trim().toLowerCase()
  return MODALITY_ALIASES[key] ?? null
}

function parseModalities(raw: string): ModalityKey[] {
  const result: ModalityKey[] = []
  for (const part of raw.split(/\s*(?:,|\be\b|\band\b)\s*/i)) {
    const modality = normalizeModality(part)
    if (modality && !result.includes(modality)) {
      result.push(modality)
    }
  }
  return result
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

function parseModelMeta(model: PricingModel): ParsedModelMeta {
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

  const modalities: ModalityKey[] = []
  if (modalitiesMatch) {
    for (const modality of parseModalities(modalitiesMatch[1])) {
      if (!modalities.includes(modality)) modalities.push(modality)
    }
  } else if (model.input_modalities?.length) {
    for (const item of model.input_modalities) {
      const modality = normalizeModality(item)
      if (modality && !modalities.includes(modality)) {
        modalities.push(modality)
      }
    }
  }

  const hasUnavailableText = /indispon[ií]vel|unavailable|offline/i.test(
    description
  )
  const hasCatalogSignal = (model.enable_groups?.length ?? 0) > 0
  const available = hasCatalogSignal && !hasUnavailableText

  return { context, maxOutput, speed, quantization, modalities, available }
}

function ModelRow(props: {
  model: PricingModel
  priceFormatter: Intl.NumberFormat
  meta: ParsedModelMeta
  availableLabel: string
  unavailableLabel: string
}) {
  const { t } = useTranslation()
  const { copyToClipboard } = useCopyToClipboard({
    successMessage: t('Model name copied'),
  })
  const { model, priceFormatter, meta } = props
  const displayName =
    model.display_name?.trim() || humanizeModelName(model.model_name)
  const tagBadges = parseModelTagBadges(model.tags)
  const iconKey = model.icon || model.vendor_icon
  const icon = iconKey ? getLobeIcon(iconKey, 18) : null
  const isRequestPriced = model.quota_type === QUOTA_TYPE_VALUES.REQUEST
  const isDynamicPricing = isDynamicPricingModel(model)

  const formatPrice = (type: PriceType) => {
    if (isRequestPriced || isDynamicPricing) return '—'
    const value = calculateTokenPrice(model, type, 1)
    return Number.isFinite(value) ? priceFormatter.format(value) : '—'
  }

  return (
    <tr className='group border-border/60 hover:bg-muted/30 border-t transition-colors'>
      <td className='px-3 py-2.5 sm:px-4'>
        <div className='flex min-w-0 items-center gap-2.5'>
          <span className='bg-background flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border shadow-xs'>
            {icon ? (
              <span className='flex items-center justify-center'>{icon}</span>
            ) : (
              <span className='text-muted-foreground text-xs font-semibold'>
                {displayName.charAt(0).toUpperCase()}
              </span>
            )}
          </span>
          <div className='flex min-w-0 flex-col gap-0.5'>
            <div className='flex min-w-0 flex-wrap items-center gap-1.5'>
              <span className='text-xs leading-tight font-semibold break-words'>
                {displayName}
              </span>
              <ShieldCheck
                className='text-muted-foreground size-3.5 shrink-0'
                aria-hidden='true'
              />
              {tagBadges.map((badge, index) => (
                <span
                  key={`${badge.label}-${index}`}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-px text-[10px] leading-none font-semibold',
                    badge.isNew
                      ? 'new-tag-gold px-2 tracking-wider uppercase'
                      : MODEL_BADGE_TONE_CLASSES[badge.tone]
                  )}
                >
                  {badge.isNew ? (
                    <Sparkles
                      className='size-2.5 fill-current'
                      aria-hidden='true'
                    />
                  ) : badge.icon ? (
                    <Zap className='size-2.5 fill-current' aria-hidden='true' />
                  ) : null}
                  {badge.label}
                </span>
              ))}
            </div>
            <span className='flex min-w-0 items-center gap-1'>
              <span
                className='text-muted-foreground truncate font-mono text-[11px]'
                title={model.model_name}
              >
                {model.model_name}
              </span>
              <button
                type='button'
                onClick={(event) => {
                  event.stopPropagation()
                  void copyToClipboard(model.model_name)
                }}
                aria-label={t('Copy model name')}
                title={t('Copy model name')}
                className='text-muted-foreground hover:text-foreground hover:bg-muted inline-flex size-5 shrink-0 items-center justify-center rounded opacity-100 transition-opacity focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100'
              >
                <Copy className='size-3' aria-hidden='true' />
              </button>
            </span>
          </div>
        </div>
      </td>
      <td className='px-2 py-2.5 text-right font-mono text-[11px] whitespace-nowrap'>
        {formatPrice('input')}
      </td>
      <td className='px-2 py-2.5 text-right font-mono text-[11px] whitespace-nowrap'>
        {formatPrice('output')}
      </td>
      <td className='px-2 py-2.5 text-right font-mono text-[11px] whitespace-nowrap'>
        {formatPrice('cache')}
      </td>
      <td className='px-2 py-2.5 text-right font-mono text-[11px] whitespace-nowrap'>
        {meta.context ?? '—'}
      </td>
      <td className='px-2 py-2.5'>
        {meta.modalities.length > 0 ? (
          <div className='flex flex-wrap items-center gap-1'>
            {meta.modalities.map((modality) => {
              const Icon = MODALITY_ICONS[modality]
              const label = t(MODALITY_LABEL_KEYS[modality])
              return (
                <span
                  key={modality}
                  role='img'
                  aria-label={label}
                  title={label}
                  className='border-border/70 bg-muted/40 text-muted-foreground inline-flex size-6 shrink-0 items-center justify-center rounded-md border'
                >
                  <Icon className='size-3.5' aria-hidden='true' />
                </span>
              )
            })}
          </div>
        ) : (
          <span className='text-muted-foreground text-[11px]'>—</span>
        )}
      </td>
      <td className='px-2 py-2.5 text-right font-mono text-[11px] whitespace-nowrap'>
        {meta.speed ?? '—'}
      </td>
      <td className='px-2 py-2.5 text-right font-mono text-[11px] whitespace-nowrap'>
        {meta.maxOutput ?? '—'}
      </td>
      <td className='px-2 py-2.5 font-mono text-[11px] whitespace-nowrap'>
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
        <table className='w-full min-w-[1040px] table-fixed border-collapse text-sm'>
          <thead>
            <tr className='text-muted-foreground border-b text-[10px] tracking-wide uppercase'>
              <th className='w-[29%] px-3 py-2.5 text-left font-medium sm:px-4'>
                {t('Model')}
              </th>
              <th className='w-[8%] px-2 py-2.5 text-right font-medium'>
                {t('Input')}
              </th>
              <th className='w-[8%] px-2 py-2.5 text-right font-medium'>
                {t('Output')}
              </th>
              <th className='w-[9%] px-2 py-2.5 text-right font-medium'>
                {t('Cached input')}
              </th>
              <th className='w-[5.5%] px-2 py-2.5 text-right font-medium'>
                {t('Context')}
              </th>
              <th className='w-[8.5%] px-2 py-2.5 text-left font-medium'>
                {t('Modalities')}
              </th>
              <th className='w-[7%] px-2 py-2.5 text-right font-medium'>
                {t('Speed')}
              </th>
              <th className='w-[6.5%] px-2 py-2.5 text-right font-medium'>
                {t('Max output')}
              </th>
              <th className='w-[7%] px-2 py-2.5 text-left font-medium'>
                {t('Quantization')}
              </th>
              <th className='w-[11.5%] px-3 py-2.5 text-left font-medium sm:px-4'>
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
                meta={parseModelMeta(model)}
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

function toStringList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw.filter((item): item is string => typeof item === 'string')
}

function pickModels(names: string[], models: PricingModel[]): PricingModel[] {
  if (names.length === 0 || models.length === 0) return []
  const byName = new Map(models.map((model) => [model.model_name, model]))
  const seen = new Set<string>()
  const result: PricingModel[] = []
  for (const name of names) {
    const model = byName.get(name)
    if (model && !seen.has(name)) {
      seen.add(name)
      result.push(model)
    }
  }
  return result
}

export function DashboardModelsPanel() {
  const { t, i18n } = useTranslation()
  const { status } = useStatus()

  const hasExplicitBoards =
    Array.isArray(status?.dashboard_models_abliterated) ||
    Array.isArray(status?.dashboard_models_non_abliterated)

  const legacyNames = useMemo(
    () => toStringList(status?.dashboard_models),
    [status?.dashboard_models]
  )
  const explicitAbliterated = useMemo(
    () => toStringList(status?.dashboard_models_abliterated),
    [status?.dashboard_models_abliterated]
  )
  const explicitNonAbliterated = useMemo(
    () => toStringList(status?.dashboard_models_non_abliterated),
    [status?.dashboard_models_non_abliterated]
  )

  const abliteratedNames = hasExplicitBoards
    ? explicitAbliterated
    : legacyNames.filter((name) => name.toLowerCase().includes('abliterated'))
  const nonAbliteratedNames = hasExplicitBoards
    ? explicitNonAbliterated
    : legacyNames.filter((name) => !name.toLowerCase().includes('abliterated'))

  const shouldFetch =
    abliteratedNames.length > 0 || nonAbliteratedNames.length > 0
  const { models } = usePricingData(shouldFetch)

  const abliterated = useMemo(
    () =>
      pickModels(abliteratedNames, models).filter((model) =>
        model.model_name.toLowerCase().includes('abliterated')
      ),
    [models, abliteratedNames]
  )

  const nonAbliterated = useMemo(
    () =>
      pickModels(nonAbliteratedNames, models).filter(
        (model) => !model.model_name.toLowerCase().includes('abliterated')
      ),
    [models, nonAbliteratedNames]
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
