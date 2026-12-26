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
import { Save, Search } from 'lucide-react'
import { Reorder } from 'motion/react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { AutoGroupOrderItem } from '@/components/auto-group-order-item'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'

import { SettingsSection } from '../components/settings-section'
import { useUpdateOption } from '../hooks/use-update-option'

type DashboardModelsSectionProps = {
  data: string
}

type DashboardBoardKey = 'abliterated' | 'non_abliterated'

type BoardSelection = Record<DashboardBoardKey, string[]>

type ModelOption = {
  model_name: string
  display_name?: string
  vendor_name?: string
}

function isAbliteratedModel(modelName: string): boolean {
  return modelName.toLowerCase().includes('abliterated')
}

function uniqueStrings(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const result: string[] = []
  for (const item of value) {
    if (typeof item !== 'string') continue
    const name = item.trim()
    if (!name || seen.has(name)) continue
    seen.add(name)
    result.push(name)
  }
  return result
}

function moveItem(
  list: string[],
  index: number,
  direction: 'up' | 'down'
): string[] {
  const target = direction === 'up' ? index - 1 : index + 1
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  const current = next[index]
  next[index] = next[target]
  next[target] = current
  return next
}

function parseSelection(raw: string): BoardSelection {
  try {
    const parsed = JSON.parse(raw || '[]')
    if (Array.isArray(parsed)) {
      const names = uniqueStrings(parsed)
      return {
        abliterated: names.filter(isAbliteratedModel),
        non_abliterated: names.filter((name) => !isAbliteratedModel(name)),
      }
    }
    if (parsed && typeof parsed === 'object') {
      const record = parsed as Record<string, unknown>
      return {
        abliterated: uniqueStrings(record.abliterated).filter(
          isAbliteratedModel
        ),
        non_abliterated: uniqueStrings(record.non_abliterated).filter(
          (name) => !isAbliteratedModel(name)
        ),
      }
    }
  } catch {
    // Invalid JSON falls back to an empty selection.
  }
  return { abliterated: [], non_abliterated: [] }
}

export function DashboardModelsSection({ data }: DashboardModelsSectionProps) {
  const { t } = useTranslation()
  const updateOption = useUpdateOption()
  const { models, isLoading, error } = usePricingData(true)
  const [selected, setSelected] = useState<BoardSelection>(() =>
    parseSelection(data)
  )
  const [hasChanges, setHasChanges] = useState(false)
  const [search, setSearch] = useState('')
  const [vendorFilter, setVendorFilter] = useState('')
  const pending = updateOption.isPending

  useEffect(() => {
    if (pending || hasChanges) return
    setSelected(parseSelection(data))
  }, [data, hasChanges, pending])

  const modelsByName = useMemo(
    () => new Map(models.map((model) => [model.model_name, model])),
    [models]
  )

  const vendorOptions = useMemo(() => {
    const vendors = new Set<string>()
    for (const model of models) {
      if (isAbliteratedModel(model.model_name)) continue
      if (model.vendor_name) vendors.add(model.vendor_name)
    }
    return [...vendors].sort((a, b) => a.localeCompare(b))
  }, [models])

  const groups = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    const sorted = [...models].sort((a, b) =>
      a.model_name.localeCompare(b.model_name)
    )
    const visible = sorted.filter((model) => {
      if (!keyword) return true
      return [
        model.model_name,
        model.display_name ?? '',
        model.vendor_name ?? '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword)
    })
    return {
      abliterated: visible.filter((model) =>
        isAbliteratedModel(model.model_name)
      ),
      non_abliterated: visible.filter(
        (model) =>
          !isAbliteratedModel(model.model_name) &&
          (!vendorFilter || model.vendor_name === vendorFilter)
      ),
    }
  }, [models, search, vendorFilter])

  const toggle = (board: DashboardBoardKey, name: string) => {
    setSelected((prev) => {
      const list = prev[board]
      return {
        ...prev,
        [board]: list.includes(name)
          ? list.filter((item) => item !== name)
          : [...list, name],
      }
    })
    setHasChanges(true)
  }

  const setBoardOrder = (board: DashboardBoardKey, next: string[]) => {
    setSelected((prev) => ({ ...prev, [board]: next }))
    setHasChanges(true)
  }

  const moveSelected = (
    board: DashboardBoardKey,
    index: number,
    direction: 'up' | 'down'
  ) => {
    setSelected((prev) => ({
      ...prev,
      [board]: moveItem(prev[board], index, direction),
    }))
    setHasChanges(true)
  }

  const removeSelected = (board: DashboardBoardKey, name: string) => {
    setSelected((prev) => ({
      ...prev,
      [board]: prev[board].filter((item) => item !== name),
    }))
    setHasChanges(true)
  }

  const handleClear = () => {
    setSelected({ abliterated: [], non_abliterated: [] })
    setHasChanges(true)
  }

  const handleSave = async () => {
    try {
      await updateOption.mutateAsync({
        key: 'console_setting.dashboard_models',
        value: JSON.stringify(selected),
      })
      setHasChanges(false)
    } catch {
      // Error toast is handled by useUpdateOption.
    }
  }

  const selectedCount =
    selected.abliterated.length + selected.non_abliterated.length

  const renderBoard = (
    title: string,
    board: DashboardBoardKey,
    list: ModelOption[],
    extra?: ReactNode
  ) => {
    const selectedNames = selected[board]
    return (
      <div className='space-y-2'>
        <div className='flex items-center justify-between gap-2'>
          <div className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
            {title} ({list.length})
          </div>
          <span className='text-muted-foreground text-[11px]'>
            {t('Selected')}: {selectedNames.length}
          </span>
        </div>
        {extra}
        <div className='border-border/60 bg-muted/20 rounded-lg border p-1.5'>
          <div className='text-muted-foreground flex items-center justify-between gap-2 px-1 pb-1 text-[11px]'>
            <span className='font-semibold tracking-wider uppercase'>
              {t('Display order')}
            </span>
            {selectedNames.length > 1 && <span>{t('Drag to reorder')}</span>}
          </div>
          {selectedNames.length === 0 ? (
            <p className='text-muted-foreground px-1 py-1.5 text-[11px]'>
              {t('Select models below to add them to the order.')}
            </p>
          ) : (
            <Reorder.Group
              as='ol'
              axis='y'
              values={selectedNames}
              onReorder={(next) => setBoardOrder(board, next)}
              aria-label={`${title} — ${t('Display order')}`}
              className='flex max-h-64 flex-col gap-1 overflow-y-auto'
            >
              {selectedNames.map((name, index) => {
                const meta = modelsByName.get(name)
                const displayName = meta?.display_name?.trim()
                return (
                  <AutoGroupOrderItem
                    key={name}
                    group={name}
                    index={index}
                    count={selectedNames.length}
                    leading={
                      <span className='text-muted-foreground w-5 shrink-0 text-center font-mono text-[11px] tabular-nums'>
                        {index + 1}
                      </span>
                    }
                    onMove={(itemIndex, direction) =>
                      moveSelected(board, itemIndex, direction)
                    }
                    onRemove={(value) => removeSelected(board, value)}
                  >
                    {displayName && displayName !== name && (
                      <span className='text-muted-foreground truncate text-[11px]'>
                        {displayName}
                      </span>
                    )}
                    {meta?.vendor_name && (
                      <span className='text-muted-foreground shrink-0 text-[11px]'>
                        {meta.vendor_name}
                      </span>
                    )}
                  </AutoGroupOrderItem>
                )
              })}
            </Reorder.Group>
          )}
        </div>
        <div className='border-border/50 bg-background/40 max-h-72 space-y-0.5 overflow-y-auto rounded-lg border p-1.5'>
          {list.length === 0 ? (
            <div className='text-muted-foreground px-2 py-3 text-xs'>
              {t('No models found')}
            </div>
          ) : (
            list.map((model) => (
              <label
                key={model.model_name}
                className='hover:bg-muted/50 flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5'
              >
                <Checkbox
                  checked={selectedNames.includes(model.model_name)}
                  disabled={pending}
                  onCheckedChange={() => toggle(board, model.model_name)}
                />
                <span className='flex min-w-0 flex-1 items-center justify-between gap-2'>
                  <span className='truncate font-mono text-xs'>
                    {model.model_name}
                  </span>
                  {model.vendor_name && (
                    <span className='text-muted-foreground shrink-0 text-[11px]'>
                      {model.vendor_name}
                    </span>
                  )}
                </span>
              </label>
            ))
          )}
        </div>
      </div>
    )
  }

  return (
    <SettingsSection title={t('Dashboard Models')}>
      <div className='space-y-4'>
        <p className='text-muted-foreground text-sm'>
          {t('Choose which models appear on the dashboard overview.')}
        </p>
        <p className='text-muted-foreground text-xs'>
          {t(
            'Abliterated and non-abliterated models have separate lists. Only the models selected for each list appear in the corresponding table.'
          )}
        </p>
        <p className='text-muted-foreground text-xs'>
          {t(
            'Drag the selected models to set the order shown on the dashboard.'
          )}
        </p>

        <div className='flex flex-wrap items-center gap-2'>
          <div className='relative min-w-56 flex-1'>
            <Search className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('Search models...')}
              className='pl-8'
            />
          </div>
          <span className='text-muted-foreground text-xs'>
            {t('Selected')}: {selectedCount}
          </span>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={handleClear}
            disabled={selectedCount === 0 || pending}
          >
            {t('Clear')}
          </Button>
        </div>

        {isLoading ? (
          <div className='text-muted-foreground py-6 text-center text-xs'>
            {t('Loading...')}
          </div>
        ) : error ? (
          <div className='text-destructive py-6 text-center text-xs'>
            {t('Failed to load models')}
          </div>
        ) : (
          <div className='grid gap-4 md:grid-cols-2'>
            {renderBoard(
              t('Abliterated models'),
              'abliterated',
              groups.abliterated
            )}
            {renderBoard(
              t('Non-abliterated models'),
              'non_abliterated',
              groups.non_abliterated,
              <NativeSelect
                value={vendorFilter}
                onChange={(event) => setVendorFilter(event.target.value)}
                disabled={pending}
                className='w-full'
                aria-label={t('Vendor')}
              >
                <NativeSelectOption value=''>
                  {t('All vendors')}
                </NativeSelectOption>
                {vendorOptions.map((vendor) => (
                  <NativeSelectOption key={vendor} value={vendor}>
                    {vendor}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            )}
          </div>
        )}

        <div>
          <Button
            type='button'
            size='sm'
            variant='secondary'
            onClick={handleSave}
            disabled={!hasChanges || updateOption.isPending}
          >
            <Save className='mr-2 h-4 w-4' />
            {updateOption.isPending ? t('Saving...') : t('Save Settings')}
          </Button>
        </div>
      </div>
    </SettingsSection>
  )
}
