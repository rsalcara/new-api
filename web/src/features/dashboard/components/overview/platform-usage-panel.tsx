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
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getPlatformUsageOverview } from '@/features/dashboard/api'
import { formatNumber, formatQuota } from '@/lib/format'
import { requireServerSuccess } from '@/lib/server-error-message'

const SCOPES = [
  { key: 'all', label: 'All accounts' },
  { key: 'clients', label: 'Clients' },
  { key: 'admins', label: 'Admins' },
  { key: 'me', label: 'My account' },
] as const

type Scope = (typeof SCOPES)[number]['key']

function OverviewTile(props: {
  title: string
  value: string
  loading: boolean
}) {
  return (
    <div className='bg-background/60 rounded-lg border px-2 py-1.5 sm:rounded-xl sm:p-3'>
      <span className='text-muted-foreground block truncate text-xs'>
        {props.title}
      </span>
      {props.loading ? (
        <Skeleton className='mt-1 h-6 w-24' />
      ) : (
        <span className='mt-1 block text-base font-semibold sm:text-lg'>
          {props.value}
        </span>
      )}
    </div>
  )
}

/**
 * Consolidated balance and consumption of a scope of accounts. Rendered only
 * for administrators; the default scope is every account.
 */
export function PlatformUsagePanel() {
  const { t } = useTranslation()
  const [scope, setScope] = useState<Scope>('all')

  const query = useQuery({
    queryKey: ['dashboard', 'platform-usage', scope],
    queryFn: async () =>
      requireServerSuccess(await getPlatformUsageOverview(scope)),
    staleTime: 60 * 1000,
  })

  const data = query.data?.data
  const loading = query.isPending

  return (
    <div className='bg-card overflow-hidden rounded-2xl border shadow-xs'>
      <div className='flex flex-col gap-3 p-3 sm:gap-4 sm:p-5'>
        <div className='flex flex-wrap items-start justify-between gap-3'>
          <div className='flex flex-col gap-1'>
            <h3 className='text-sm font-semibold sm:text-base'>
              {t('Platform overview')}
            </h3>
            <p className='text-muted-foreground text-xs sm:text-sm'>
              {t('Consolidated balance and usage of the selected accounts')}
            </p>
          </div>
          <div
            className='flex flex-wrap gap-1.5'
            role='group'
            aria-label={t('Scope')}
          >
            {SCOPES.map((item) => (
              <Button
                key={item.key}
                type='button'
                size='sm'
                variant={scope === item.key ? 'default' : 'outline'}
                aria-pressed={scope === item.key}
                onClick={() => setScope(item.key)}
              >
                {t(item.label)}
              </Button>
            ))}
          </div>
        </div>

        <div className='grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3'>
          <OverviewTile
            title={t('Last 24h usage')}
            value={formatQuota(data?.last_24h_quota ?? 0)}
            loading={loading}
          />
          <OverviewTile
            title={t('Historical Usage')}
            value={formatQuota(data?.used_quota ?? 0)}
            loading={loading}
          />
          <OverviewTile
            title={t('Request Count')}
            value={formatNumber(data?.request_count ?? 0)}
            loading={loading}
          />
        </div>

        <div className='flex flex-col gap-1.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:text-sm'>
          <span className='text-muted-foreground'>
            {t('Accounts in scope')}
          </span>
          <span className='font-semibold'>
            {loading ? '—' : formatNumber(data?.users ?? 0)}
          </span>
        </div>
        <div className='flex flex-col gap-1.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:text-sm'>
          <span className='text-muted-foreground'>{t('Balance in scope')}</span>
          <span className='font-semibold'>
            {loading ? '—' : formatQuota(data?.quota ?? 0)}
          </span>
        </div>

        {query.isError ? (
          <p className='text-destructive text-xs'>
            {t('Failed to load the platform overview')}
          </p>
        ) : null}
      </div>
    </div>
  )
}
