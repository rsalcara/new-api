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
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'

import { SettingsSection } from '../components/settings-section'
import { useUpdateOption } from '../hooks/use-update-option'

type DashboardModelsSectionProps = {
  data: string
}

function parseList(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw || '[]')
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is string => typeof item === 'string')
  } catch {
    return []
  }
}

export function DashboardModelsSection({ data }: DashboardModelsSectionProps) {
  const { t } = useTranslation()
  const updateOption = useUpdateOption()
  const { models, isLoading, error } = usePricingData(true)
  const [selected, setSelected] = useState<string[]>(() => parseList(data))
  const [hasChanges, setHasChanges] = useState(false)
  const [search, setSearch] = useState('')
  const pending = updateOption.isPending

  useEffect(() => {
    if (pending || hasChanges) return
    setSelected(parseList(data))
  }, [data, hasChanges, pending])

  const groups = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    const sorted = [...models].sort((a, b) =>
      a.model_name.localeCompare(b.model_name)
    )
    const visible = sorted.filter(
      (model) =>
        !keyword || model.model_name.toLowerCase().includes(keyword)
    )
    return {
      abliterated: visible.filter((m) =>
        m.model_name.toLowerCase().includes('abliterated')
      ),
      original: visible.filter(
        (m) => !m.model_name.toLowerCase().includes('abliterated')
      ),
    }
  }, [models, search])

  const toggle = (name: string) => {
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    )
    setHasChanges(true)
  }

  const handleClear = () => {
    setSelected([])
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

  const renderGroup = (title: string, list: typeof groups.abliterated) => (
    <div className='space-y-1.5'>
      <div className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
        {title} ({list.length})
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
                checked={selected.includes(model.model_name)}
                disabled={pending}
                onCheckedChange={() => toggle(model.model_name)}
              />
              <span className='truncate font-mono text-xs'>
                {model.model_name}
              </span>
            </label>
          ))
        )}
      </div>
    </div>
  )

  return (
    <SettingsSection title={t('Dashboard Models')}>
      <div className='space-y-4'>
        <p className='text-muted-foreground text-sm'>
          {t('Choose which models appear on the dashboard overview.')}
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
            {t('Selected')}: {selected.length}
          </span>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={handleClear}
            disabled={selected.length === 0 || pending}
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
            {renderGroup(t('Abliterated models'), groups.abliterated)}
            {renderGroup(t('Non-abliterated models'), groups.original)}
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
