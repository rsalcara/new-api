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
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Layers, Save, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { ErrorState } from '@/components/error-state'
import { SectionPageLayout } from '@/components/layout'
import { LoadingState } from '@/components/loading-state'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { updateSystemOption } from '@/features/system-settings/api'
import {
  getOptionValue,
  useSystemOptions,
} from '@/features/system-settings/hooks/use-system-options'
import {
  GroupRatioVisualEditor,
  removeGroupFromSettingsData,
  type GroupSettingsSection,
} from '@/features/system-settings/models/group-ratio-visual-editor'
import { handleServerError } from '@/lib/handle-server-error'
import { requireServerSuccess } from '@/lib/server-error-message'

import { getGroupSummary, type GroupSummaryItem } from './api'

type GroupSettingsState = {
  GroupRatio: string
  TopupGroupRatio: string
  UserUsableGroups: string
  GroupGroupRatio: string
  AutoGroups: string
  GroupSpecialUsableGroup: string
  MaxTokenAutoGroups: number
  DefaultUseAutoGroup: boolean
}

const GROUP_OPTION_DEFAULTS = {
  GroupRatio: '{}',
  TopupGroupRatio: '{}',
  UserUsableGroups: '{}',
  GroupGroupRatio: '{}',
  AutoGroups: '[]',
  MaxTokenAutoGroups: 5,
  DefaultUseAutoGroup: false,
  'group_ratio_setting.group_special_usable_group': '{}',
} as const

function toSettingsState(
  values: Record<string, string | number | boolean | unknown[]>
): GroupSettingsState {
  return {
    GroupRatio: String(values.GroupRatio || '{}'),
    TopupGroupRatio: String(values.TopupGroupRatio || '{}'),
    UserUsableGroups: String(values.UserUsableGroups || '{}'),
    GroupGroupRatio: String(values.GroupGroupRatio || '{}'),
    AutoGroups: String(values.AutoGroups || '[]'),
    GroupSpecialUsableGroup: String(
      values['group_ratio_setting.group_special_usable_group'] || '{}'
    ),
    MaxTokenAutoGroups:
      Number(values.MaxTokenAutoGroups) > 0
        ? Number(values.MaxTokenAutoGroups)
        : 5,
    DefaultUseAutoGroup: Boolean(values.DefaultUseAutoGroup),
  }
}

function parseJsonValue(
  raw: string,
  kind: 'object' | 'array'
): string | null {
  try {
    const parsed: unknown = JSON.parse(raw || '')
    if (kind === 'array') {
      return Array.isArray(parsed) ? JSON.stringify(parsed) : null
    }
    return parsed &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed)
      ? JSON.stringify(parsed)
      : null
  } catch {
    return null
  }
}

function GroupCountLink(props: {
  value: number
  to: '/users' | '/channels'
  groupName: string
}) {
  if (props.value <= 0) {
    return <span className='text-muted-foreground/60'>0</span>
  }
  return (
    <Link
      to={props.to}
      search={{ group: [props.groupName] }}
      className='font-medium underline-offset-4 hover:underline'
    >
      {props.value}
    </Link>
  )
}

function GroupOverview(props: {
  groups: GroupSummaryItem[]
  saving: boolean
  onDeleteGroup: (group: GroupSummaryItem) => void
}) {
  const { t } = useTranslation()

  return (
    <Card className='min-w-0 shadow-none'>
      <CardHeader className='gap-1 border-b'>
        <CardTitle className='flex items-center gap-2 text-base'>
          <Layers className='text-orange-500 size-4' aria-hidden='true' />
          {t('Group overview')}
        </CardTitle>
        <p className='text-muted-foreground text-xs'>
          {t(
            'See where each group is used across users, channels, models and tokens.'
          )}
        </p>
      </CardHeader>
      <CardContent className='p-0'>
        <div className='overflow-x-auto'>
          <table className='w-full min-w-[820px] border-collapse text-sm'>
            <thead>
              <tr className='text-muted-foreground border-b text-[11px] tracking-wide uppercase'>
                <th className='px-4 py-2.5 text-left font-medium'>
                  {t('Group')}
                </th>
                <th className='px-3 py-2.5 text-right font-medium'>
                  {t('Ratio')}
                </th>
                <th className='px-3 py-2.5 text-right font-medium'>
                  {t('Top-up ratio')}
                </th>
                <th className='px-3 py-2.5 text-right font-medium'>
                  {t('Users')}
                </th>
                <th className='px-3 py-2.5 text-right font-medium'>
                  {t('Channels')}
                </th>
                <th className='px-3 py-2.5 text-right font-medium'>
                  {t('Models')}
                </th>
                <th className='px-3 py-2.5 text-right font-medium'>
                  {t('Tokens')}
                </th>
                <th className='px-3 py-2.5 text-right font-medium'>
                  {t('Auto')}
                </th>
                <th className='px-4 py-2.5 text-right font-medium'>
                  {t('Actions')}
                </th>
              </tr>
            </thead>
            <tbody>
              {props.groups.map((group) => {
                const inUse =
                  group.users + group.channels + group.models + group.tokens >
                  0
                return (
                  <tr
                    key={group.name}
                    className='border-border/50 hover:bg-muted/30 border-t transition-colors'
                  >
                    <td className='px-4 py-2.5'>
                      <div className='flex flex-wrap items-center gap-1.5'>
                        <span className='font-mono text-xs font-semibold'>
                          {group.name}
                        </span>
                        {group.label ? (
                          <span className='text-muted-foreground text-xs'>
                            {t(group.label)}
                          </span>
                        ) : null}
                        {!group.configured && (
                          <span className='border-warning/40 bg-warning/10 text-warning rounded-full border px-1.5 py-px text-[10px] font-medium'>
                            {t('Not configured')}
                          </span>
                        )}
                        {group.configured && !group.selectable && (
                          <span className='border-border/60 text-muted-foreground rounded-full border px-1.5 py-px text-[10px]'>
                            {t('Not selectable')}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className='px-3 py-2.5 text-right font-mono text-xs'>
                      {group.ratio ?? '—'}
                    </td>
                    <td className='px-3 py-2.5 text-right font-mono text-xs'>
                      {group.topup_ratio ?? '—'}
                    </td>
                    <td className='px-3 py-2.5 text-right font-mono text-xs'>
                      <GroupCountLink
                        value={group.users}
                        to='/users'
                        groupName={group.name}
                      />
                    </td>
                    <td className='px-3 py-2.5 text-right font-mono text-xs'>
                      <GroupCountLink
                        value={group.channels}
                        to='/channels'
                        groupName={group.name}
                      />
                    </td>
                    <td className='px-3 py-2.5 text-right font-mono text-xs'>
                      {group.models}
                    </td>
                    <td className='px-3 py-2.5 text-right font-mono text-xs'>
                      {group.tokens}
                    </td>
                    <td className='px-3 py-2.5 text-right font-mono text-xs'>
                      {group.auto_order ? `#${group.auto_order}` : '—'}
                    </td>
                    <td className='px-4 py-2.5 text-right'>
                      <Button
                        type='button'
                        variant='ghost'
                        size='sm'
                        onClick={() => props.onDeleteGroup(group)}
                        disabled={inUse || props.saving}
                        aria-label={t('Delete group')}
                        title={
                          inUse
                            ? t(
                                'This group is still in use and cannot be deleted.'
                              )
                            : t('Delete group')
                        }
                        className='text-muted-foreground hover:text-destructive h-7 w-7 p-0'
                      >
                        <Trash2 className='size-4' aria-hidden='true' />
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

export function GroupsPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const optionsQuery = useSystemOptions()
  const summaryQuery = useQuery({
    queryKey: ['group-summary'],
    queryFn: getGroupSummary,
    staleTime: 30 * 1000,
  })

  const optionValues = useMemo(
    () => getOptionValue(optionsQuery.data?.data, { ...GROUP_OPTION_DEFAULTS }),
    [optionsQuery.data?.data]
  )

  const [state, setState] = useState<GroupSettingsState | null>(null)
  const [baseline, setBaseline] = useState<GroupSettingsState | null>(null)
  const [section, setSection] = useState<GroupSettingsSection>('pricing')
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<GroupSummaryItem | null>(
    null
  )

  useEffect(() => {
    if (!optionsQuery.data || state) return
    const next = toSettingsState(optionValues)
    setState(next)
    setBaseline(next)
  }, [optionsQuery.data, optionValues, state])

  const dirty = Boolean(
    state && baseline && JSON.stringify(state) !== JSON.stringify(baseline)
  )

  const handleChange = (field: string, value: string) => {
    setState((prev) =>
      prev ? ({ ...prev, [field]: value } as GroupSettingsState) : prev
    )
  }

  const persistState = async (
    nextState: GroupSettingsState,
    successMessage?: string
  ) => {
    if (!baseline || saving) return
    const updates: { key: string; value: string | number | boolean }[] = []

    const addJsonUpdate = (
      stateKey: keyof GroupSettingsState,
      optionKey: string,
      kind: 'object' | 'array'
    ) => {
      if (nextState[stateKey] === baseline[stateKey]) return
      const parsed = parseJsonValue(String(nextState[stateKey]), kind)
      if (parsed === null) {
        throw new Error(
          t('Invalid JSON for {{field}}', { field: t(optionKey) })
        )
      }
      updates.push({ key: optionKey, value: parsed })
    }

    try {
      addJsonUpdate('GroupRatio', 'GroupRatio', 'object')
      addJsonUpdate('TopupGroupRatio', 'TopupGroupRatio', 'object')
      addJsonUpdate('UserUsableGroups', 'UserUsableGroups', 'object')
      addJsonUpdate('GroupGroupRatio', 'GroupGroupRatio', 'object')
      addJsonUpdate('AutoGroups', 'AutoGroups', 'array')
      addJsonUpdate(
        'GroupSpecialUsableGroup',
        'group_ratio_setting.group_special_usable_group',
        'object'
      )
      if (nextState.MaxTokenAutoGroups !== baseline.MaxTokenAutoGroups) {
        updates.push({
          key: 'MaxTokenAutoGroups',
          value: nextState.MaxTokenAutoGroups,
        })
      }
      if (nextState.DefaultUseAutoGroup !== baseline.DefaultUseAutoGroup) {
        updates.push({
          key: 'DefaultUseAutoGroup',
          value: nextState.DefaultUseAutoGroup,
        })
      }
    } catch (error) {
      handleServerError(error, t('Failed to save groups'))
      return
    }

    if (updates.length === 0) {
      setBaseline(nextState)
      setState(nextState)
      return
    }

    setSaving(true)
    try {
      for (const update of updates) {
        requireServerSuccess(await updateSystemOption(update))
      }
      toast.success(successMessage ?? t('Groups saved successfully'))
      setBaseline(nextState)
      setState(nextState)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['system-options'] }),
        queryClient.invalidateQueries({ queryKey: ['group-summary'] }),
        queryClient.invalidateQueries({ queryKey: ['groups'] }),
        queryClient.invalidateQueries({ queryKey: ['status'] }),
        queryClient.invalidateQueries({ queryKey: ['pricing'] }),
      ])
    } catch (error) {
      handleServerError(error, t('Failed to save groups'))
    } finally {
      setSaving(false)
    }
  }

  const handleSave = async () => {
    if (!state) return
    await persistState(state)
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !state) return
    const target = deleteTarget
    setDeleteTarget(null)
    if (target.users + target.channels + target.models + target.tokens > 0) {
      toast.error(t('This group is still in use and cannot be deleted.'))
      return
    }
    const cleaned = removeGroupFromSettingsData(
      {
        groupRatio: state.GroupRatio,
        topupGroupRatio: state.TopupGroupRatio,
        userUsableGroups: state.UserUsableGroups,
        groupGroupRatio: state.GroupGroupRatio,
        autoGroups: state.AutoGroups,
        groupSpecialUsableGroup: state.GroupSpecialUsableGroup,
      },
      target.name
    )
    const nextState: GroupSettingsState = {
      ...state,
      GroupRatio: cleaned.groupRatio,
      TopupGroupRatio: cleaned.topupGroupRatio,
      UserUsableGroups: cleaned.userUsableGroups,
      GroupGroupRatio: cleaned.groupGroupRatio,
      AutoGroups: cleaned.autoGroups,
      GroupSpecialUsableGroup: cleaned.groupSpecialUsableGroup,
    }
    setState(nextState)
    await persistState(nextState, t('Group deleted'))
  }

  const defaultUseAutoGroupField = (
    <div className='space-y-1.5'>
      <div className='flex items-center justify-between gap-3'>
        <Label htmlFor='groups-default-auto'>{t('Default to auto groups')}</Label>
        <Switch
          id='groups-default-auto'
          checked={state?.DefaultUseAutoGroup ?? false}
          onCheckedChange={(checked) =>
            setState((prev) =>
              prev ? { ...prev, DefaultUseAutoGroup: checked } : prev
            )
          }
        />
      </div>
      <p className='text-muted-foreground text-xs'>
        {t(
          'If default auto group is enabled, newly created tokens start with auto instead of an empty group.'
        )}
      </p>
    </div>
  )

  const maxTokenAutoGroupsField = (
    <div className='space-y-1.5'>
      <Label htmlFor='groups-max-auto'>
        {t('Maximum custom groups per token')}
      </Label>
      <Input
        id='groups-max-auto'
        type='number'
        min={1}
        step={1}
        value={state?.MaxTokenAutoGroups ?? 5}
        onChange={(event) => {
          const parsed = Number.parseInt(event.target.value, 10)
          setState((prev) =>
            prev
              ? {
                  ...prev,
                  MaxTokenAutoGroups:
                    Number.isFinite(parsed) && parsed > 0 ? parsed : 1,
                }
              : prev
          )
        }}
      />
      <p className='text-muted-foreground text-xs'>
        {t(
          'Limits only token-specific Auto snapshots. Global Auto inheritance remains unlimited.'
        )}
      </p>
    </div>
  )

  const isInitialLoading =
    (optionsQuery.isLoading && !optionsQuery.data) ||
    (summaryQuery.isLoading && !summaryQuery.data)

  return (
    <>
      <SectionPageLayout stackActionsOnMobile>
        <SectionPageLayout.Title>{t('Groups')}</SectionPageLayout.Title>
      <SectionPageLayout.Actions>
        <Button
          size='sm'
          onClick={() => void handleSave()}
          disabled={!dirty || saving || !state}
        >
          <Save className='mr-2 size-4' aria-hidden='true' />
          {saving ? t('Saving...') : t('Save groups')}
        </Button>
      </SectionPageLayout.Actions>
      <SectionPageLayout.Content>
        {isInitialLoading ? (
          <LoadingState />
        ) : optionsQuery.isError && !optionsQuery.data ? (
          <ErrorState
            title={t('Failed to load groups')}
            onRetry={() => {
              void optionsQuery.refetch()
              void summaryQuery.refetch()
            }}
          />
        ) : !state ? (
          <LoadingState />
        ) : (
          <div className='flex flex-col gap-4 pb-6'>
            <p className='text-muted-foreground text-sm'>
              {t(
                'Manage all groups, billing ratios, visibility and auto routing in one place. Changes here apply to users, channels, models and API keys.'
              )}
            </p>
            {summaryQuery.data ? (
              <GroupOverview
                groups={summaryQuery.data.groups}
                saving={saving}
                onDeleteGroup={setDeleteTarget}
              />
            ) : null}
            <div className='flex flex-col gap-3'>
              <div className='flex items-center gap-2'>
                <Layers className='text-orange-500 size-4' aria-hidden='true' />
                <h3 className='text-base font-semibold'>
                  {t('Group settings')}
                </h3>
              </div>
              <GroupRatioVisualEditor
                section={section}
                onSectionChange={setSection}
                defaultUseAutoGroupField={defaultUseAutoGroupField}
                groupRatio={state.GroupRatio}
                topupGroupRatio={state.TopupGroupRatio}
                userUsableGroups={state.UserUsableGroups}
                groupGroupRatio={state.GroupGroupRatio}
                autoGroups={state.AutoGroups}
                maxTokenAutoGroupsField={maxTokenAutoGroupsField}
                groupSpecialUsableGroup={state.GroupSpecialUsableGroup}
                savedGroupRatio={baseline?.GroupRatio}
                onChange={handleChange}
              />
            </div>
          </div>
        )}
      </SectionPageLayout.Content>
      </SectionPageLayout>
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title={t('Delete group')}
        desc={t('Delete group "{{name}}"? This removes it from the group settings.', {
          name: deleteTarget?.name ?? '',
        })}
        confirmText={t('Delete')}
        handleConfirm={() => void handleConfirmDelete()}
        isLoading={saving}
        className='sm:max-w-sm'
      />
    </>
  )
}
