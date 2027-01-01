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
import { Gift } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import { TitledCard } from '@/components/ui/titled-card'
import { getModels } from '@/features/models/api'
import type { Model } from '@/features/models/types'

import { useUpdateOption } from '../hooks/use-update-option'

type FreeModelsSectionProps = {
  /** JSON string: group -> models marked free inside it. */
  freeModels?: string
  /** JSON string: group -> description. */
  usableGroups?: string
}

function parseJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function FreeModelsSection({
  freeModels,
  usableGroups,
}: FreeModelsSectionProps) {
  const { t } = useTranslation()
  const updateOption = useUpdateOption()

  const saved = useMemo(
    () => parseJson<Record<string, string[]>>(freeModels, {}),
    [freeModels]
  )
  const [draft, setDraft] = useState<Record<string, string[]>>(saved)
  const [saving, setSaving] = useState(false)

  const groups = useMemo(
    () => parseJson<Record<string, string>>(usableGroups, {}),
    [usableGroups]
  )

  const { data, isLoading } = useQuery({
    queryKey: ['models-for-free-flags'],
    queryFn: () => getModels({ p: 1, page_size: 1000 }),
    staleTime: 60 * 1000,
  })

  const models: Model[] = useMemo(() => data?.data?.items ?? [], [data])
  const groupNames = Object.keys(groups).sort()

  const toggle = (group: string, modelName: string, checked: boolean) => {
    setDraft((current) => {
      const next = { ...current }
      const list = new Set(next[group] ?? [])
      if (checked) list.add(modelName)
      else list.delete(modelName)
      const sorted = [...list].sort()
      if (sorted.length === 0) delete next[group]
      else next[group] = sorted
      return next
    })
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateOption.mutateAsync({
        key: 'FreeModels',
        value: JSON.stringify(draft),
      })
    } finally {
      setSaving(false)
    }
  }

  const renderGroup = (group: string) => {
    const groupModels = models
      .filter((model) => (model.enable_groups ?? []).includes(group))
      .sort((a, b) => a.model_name.localeCompare(b.model_name))
    const freeSet = new Set(draft[group] ?? [])

    return (
      <TitledCard
        key={group}
        title={group}
        description={groups[group]}
        icon={<Gift className='size-4' />}
      >
        {groupModels.length === 0 ? (
          <p className='text-muted-foreground text-sm'>
            {t('No model is enabled for this group.')}
          </p>
        ) : (
          <div className='grid gap-2 sm:grid-cols-2'>
            {groupModels.map((model) => (
              <label
                key={model.model_name}
                className='border-border/60 hover:bg-muted/40 flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm'
              >
                <Checkbox
                  checked={freeSet.has(model.model_name)}
                  onCheckedChange={(value) =>
                    toggle(group, model.model_name, value === true)
                  }
                />
                <span className='truncate font-mono text-xs'>
                  {model.model_name}
                </span>
              </label>
            ))}
          </div>
        )}
      </TitledCard>
    )
  }

  const renderBody = () => {
    if (isLoading) return <Skeleton className='h-32 w-full' />
    if (groupNames.length === 0) {
      return (
        <p className='text-muted-foreground text-sm'>
          {t('No group is configured yet.')}
        </p>
      )
    }
    return groupNames.map(renderGroup)
  }

  return (
    <div className='flex flex-col gap-4'>
      <p className='text-muted-foreground text-sm'>
        {t(
          'A model marked free inside a group bills at zero, so requests consume no quota and the user does not need to top up. The model must still be enabled for the group.'
        )}
      </p>

      {renderBody()}

      <div className='flex justify-end'>
        <Button onClick={() => void handleSave()} disabled={saving}>
          {t('Save changes')}
        </Button>
      </div>
    </div>
  )
}
