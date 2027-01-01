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
import { useMemo } from 'react'

import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { getDisplayGroupRatio } from '@/features/pricing/lib/model-helpers'
import { calculateTokenPrice } from '@/features/pricing/lib/price'
import type { PricingModel } from '@/features/pricing/types'
import { useStatus } from '@/hooks/use-status'

export type ShowcaseRow = {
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

export const ABLITERATED_ROWS: ShowcaseRow[] = [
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

export const ORIGINAL_ROWS: ShowcaseRow[] = [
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

export type ShowcaseBoard = 'abliterated' | 'original'

export function toStringList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (item): item is string => typeof item === 'string' && item.trim() !== ''
  )
}

export function applyShowcaseTag(
  row: ShowcaseRow,
  model: PricingModel | undefined
): ShowcaseRow {
  const label = model?.showcase_tag?.trim()
  if (!label) return row
  return { ...row, tagKey: undefined, tagLiteral: label, hot: true }
}

/**
 * Price in USD per 1M tokens for the given billing type, using the same
 * group-ratio rule the pricing pages use.
 */
export function priceOf(
  model: PricingModel | undefined,
  type: 'input' | 'output' | 'cache'
): number | null {
  if (!model) return null
  const value = calculateTokenPrice(model, type, getDisplayGroupRatio(model))
  return Number.isFinite(value) ? value : null
}

/**
 * The models the landing page exposes for a board (abliterated or original),
 * resolved against the live pricing catalog. Both the showcase and the credit
 * simulator read from here so they never drift apart.
 */
export function useShowcaseBoard(board: ShowcaseBoard) {
  const { status } = useStatus()
  const { models, isLoading } = usePricingData(true)

  const byName = useMemo(
    () => new Map(models.map((model) => [model.model_name, model])),
    [models]
  )

  const isOriginal = board === 'original'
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
        const abliterated = model.model_name.toLowerCase().includes('abliterated')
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

  return { models, byName, isLoading, boardNames, rows, availableRows }
}
