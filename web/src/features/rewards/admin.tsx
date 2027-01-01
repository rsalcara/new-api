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
import { Link } from '@tanstack/react-router'
import { Settings2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { SectionPageLayout } from '@/components/layout'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatQuota } from '@/lib/format'

import { getReferralsOverview } from './api'
import type { ReferralPartner } from './types'

function PartnersTable(props: {
  loading: boolean
  partners: ReferralPartner[]
}) {
  const { t } = useTranslation()

  if (props.loading) {
    return <Skeleton className='h-24 w-full' />
  }
  if (props.partners.length === 0) {
    return (
      <p className='text-muted-foreground py-6 text-sm'>
        {t('No referrer has signups yet.')}
      </p>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('User')}</TableHead>
          <TableHead>{t('Code')}</TableHead>
          <TableHead className='text-right'>{t('Total signups')}</TableHead>
          <TableHead className='text-right'>{t('Paid conversions')}</TableHead>
          <TableHead className='text-right'>{t('Available balance')}</TableHead>
          <TableHead className='text-right'>{t('Earned')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {props.partners.map((partner) => (
          <TableRow key={partner.id}>
            <TableCell className='font-medium'>{partner.username}</TableCell>
            <TableCell className='font-mono text-xs'>
              {partner.aff_code}
            </TableCell>
            <TableCell className='text-right'>{partner.signups}</TableCell>
            <TableCell className='text-right'>{partner.conversions}</TableCell>
            <TableCell className='text-right'>
              {formatQuota(partner.aff_quota)}
            </TableCell>
            <TableCell className='text-right'>
              {formatQuota(partner.aff_history)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export function RewardsAdmin() {
  const { t } = useTranslation()

  const { data, isLoading } = useQuery({
    queryKey: ['referrals-overview'],
    queryFn: getReferralsOverview,
    staleTime: 30 * 1000,
  })

  const overview = data?.data
  const partners = overview?.partners ?? []
  const totalSignups = partners.reduce((sum, p) => sum + p.signups, 0)
  const totalConversions = partners.reduce((sum, p) => sum + p.conversions, 0)

  return (
    <SectionPageLayout>
      <SectionPageLayout.Title>{t('Rewards')}</SectionPageLayout.Title>
      <SectionPageLayout.Actions>
        <Button
          variant='outline'
          size='sm'
          render={
            <Link
              to='/system-settings/billing/$section'
              params={{ section: 'quota' }}
            />
          }
        >
          <Settings2 className='size-4' />
          {t('Reward settings')}
        </Button>
      </SectionPageLayout.Actions>
      <SectionPageLayout.Content>
        <div className='mx-auto flex w-full max-w-7xl flex-col gap-4 sm:gap-5'>
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            <Card>
              <CardHeader>
                <CardTitle className='text-sm font-medium'>
                  {t('Inviter reward')}
                </CardTitle>
                <CardDescription>
                  {t('Released on the first paid top-up')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className='h-8 w-24' />
                ) : (
                  <p className='text-2xl font-bold'>
                    {formatQuota(overview?.inviter_reward ?? 0)}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className='text-sm font-medium'>
                  {t('Invitee reward')}
                </CardTitle>
                <CardDescription>
                  {t('Released on the first paid top-up')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className='h-8 w-24' />
                ) : (
                  <p className='text-2xl font-bold'>
                    {formatQuota(overview?.invitee_reward ?? 0)}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className='text-sm font-medium'>
                  {t('Total signups')}
                </CardTitle>
                <CardDescription>{t('Through referral links')}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className='text-2xl font-bold'>{totalSignups}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className='text-sm font-medium'>
                  {t('Paid conversions')}
                </CardTitle>
                <CardDescription>
                  {t('Invited accounts that topped up')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className='text-2xl font-bold'>{totalConversions}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t('Referrers')}</CardTitle>
              <CardDescription>
                {t(
                  'Accounts that already invited someone, with their signups and rewards.'
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PartnersTable loading={isLoading} partners={partners} />
            </CardContent>
          </Card>
        </div>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}
