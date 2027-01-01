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
import { ArrowRightLeft, Copy, Gift, Link2, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { SectionPageLayout } from '@/components/layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatQuota } from '@/lib/format'
import { handleServerError } from '@/lib/handle-server-error'

import { getMyReferrals, transferAffQuota } from './api'
import type { ReferralItem } from './types'

function formatDate(seconds: number, locale: string): string {
  if (!seconds) return '—'
  return new Date(seconds * 1000).toLocaleDateString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function ReferralRows(props: { rows: ReferralItem[]; locale: string }) {
  const { t } = useTranslation()
  if (props.rows.length === 0) {
    return (
      <p className='text-muted-foreground py-6 text-sm'>
        {t('No signups through your link yet.')}
      </p>
    )
  }
  return (
    <div className='divide-border/60 divide-y'>
      {props.rows.map((row) => (
        <div
          key={row.id}
          className='flex items-center justify-between gap-3 py-3 text-sm'
        >
          <div className='min-w-0'>
            <p className='truncate font-medium'>{row.username}</p>
            <p className='text-muted-foreground text-xs'>
              {formatDate(row.created_at, props.locale)}
            </p>
          </div>
          <Badge variant={row.rewarded ? 'default' : 'secondary'}>
            {row.rewarded ? t('First top-up done') : t('Waiting for top-up')}
          </Badge>
        </div>
      ))}
    </div>
  )
}

export function Rewards() {
  const { t, i18n } = useTranslation()
  const queryClient = useQueryClient()
  const [transferring, setTransferring] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['my-referrals'],
    queryFn: getMyReferrals,
    staleTime: 30 * 1000,
  })

  const referrals = data?.data
  const locale = i18n.resolvedLanguage || i18n.language

  const link = useMemo(() => {
    if (!referrals?.aff_code || typeof window === 'undefined') return ''
    return `${window.location.origin}/?aff=${referrals.aff_code}`
  }, [referrals?.aff_code])

  const paid = useMemo(
    () => (referrals?.referrals ?? []).filter((row) => row.rewarded),
    [referrals?.referrals]
  )
  const waiting = useMemo(
    () => (referrals?.referrals ?? []).filter((row) => !row.rewarded),
    [referrals?.referrals]
  )
  const pendingReward = (referrals?.inviter_reward ?? 0) * waiting.length

  const handleCopy = async () => {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
      toast.success(t('Referral link copied'))
    } catch (error: unknown) {
      handleServerError(error, t('Failed to copy the referral link'))
    }
  }

  const handleTransfer = async () => {
    if (!referrals || referrals.aff_quota <= 0 || transferring) return
    setTransferring(true)
    try {
      const response = await transferAffQuota(referrals.aff_quota)
      if (!response.success) {
        handleServerError(response, t('Failed to transfer the rewards'))
        return
      }
      toast.success(t('Rewards transferred to your balance'))
      await queryClient.invalidateQueries({ queryKey: ['my-referrals'] })
      await queryClient.invalidateQueries({ queryKey: ['self'] })
    } catch (error: unknown) {
      handleServerError(error, t('Failed to transfer the rewards'))
    } finally {
      setTransferring(false)
    }
  }

  return (
    <SectionPageLayout>
      <SectionPageLayout.Title>{t('Rewards')}</SectionPageLayout.Title>
      <SectionPageLayout.Content>
        <div className='mx-auto flex w-full max-w-7xl flex-col gap-4 sm:gap-5'>
          <p className='text-muted-foreground max-w-3xl text-sm'>
            {t(
              'Your link, your signups, your balance. Rewards are released when an invited account completes its first paid top-up.'
            )}
          </p>

          <div className='grid gap-4 lg:grid-cols-3'>
            {/* Available balance */}
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Gift className='size-4 text-orange-500' />
                  {t('Available balance')}
                </CardTitle>
                <CardDescription>
                  {t('Rewards you can move to your usage balance.')}
                </CardDescription>
              </CardHeader>
              <CardContent className='flex flex-col gap-4'>
                {isLoading ? (
                  <Skeleton className='h-10 w-40' />
                ) : (
                  <p className='text-3xl font-bold tracking-tight'>
                    {formatQuota(referrals?.aff_quota ?? 0)}
                  </p>
                )}

                <dl className='flex flex-col gap-2 text-sm'>
                  <div className='flex items-center justify-between'>
                    <dt className='text-muted-foreground'>{t('Earned')}</dt>
                    <dd className='font-medium'>
                      {formatQuota(referrals?.aff_history ?? 0)}
                    </dd>
                  </div>
                  <div className='flex items-center justify-between'>
                    <dt className='text-muted-foreground'>{t('Waiting')}</dt>
                    <dd className='font-medium'>{formatQuota(pendingReward)}</dd>
                  </div>
                </dl>

                <Button
                  onClick={() => void handleTransfer()}
                  disabled={
                    isLoading || transferring || (referrals?.aff_quota ?? 0) <= 0
                  }
                >
                  <ArrowRightLeft className='size-4' />
                  {t('Transfer to balance')}
                </Button>

                <p className='text-muted-foreground text-xs'>
                  {t(
                    'Waiting rewards are released as soon as the invited account completes its first paid top-up.'
                  )}
                </p>
              </CardContent>
            </Card>

            {/* Referral link */}
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Link2 className='size-4 text-orange-500' />
                  {t('Your link')}
                </CardTitle>
                <CardDescription>
                  {t('Signups made through this link are attributed to you.')}
                </CardDescription>
              </CardHeader>
              <CardContent className='flex flex-col gap-4'>
                <div className='flex items-center gap-2'>
                  <Input readOnly value={link} className='font-mono text-xs' />
                  <Button
                    variant='outline'
                    onClick={() => void handleCopy()}
                    disabled={!link}
                  >
                    <Copy className='size-4' />
                    {t('Copy link')}
                  </Button>
                </div>

                <dl className='flex flex-col gap-2 text-sm'>
                  <div className='flex items-center justify-between'>
                    <dt className='text-muted-foreground'>
                      {t('Total signups')}
                    </dt>
                    <dd className='font-medium'>{referrals?.aff_count ?? 0}</dd>
                  </div>
                  <div className='flex items-center justify-between'>
                    <dt className='text-muted-foreground'>
                      {t('Paid conversions')}
                    </dt>
                    <dd className='font-medium'>{paid.length}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            {/* Reward plan */}
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Users className='size-4 text-orange-500' />
                  {t('How it works')}
                </CardTitle>
                <CardDescription>
                  {t('The current reward rules for your account.')}
                </CardDescription>
              </CardHeader>
              <CardContent className='flex flex-col gap-3 text-sm'>
                <div className='border-border/60 rounded-lg border p-3'>
                  <p className='font-semibold'>
                    {formatQuota(referrals?.inviter_reward ?? 0)}
                  </p>
                  <p className='text-muted-foreground text-xs'>
                    {t(
                      'You receive this for every invited account that completes its first paid top-up.'
                    )}
                  </p>
                </div>
                <div className='border-border/60 rounded-lg border p-3'>
                  <p className='font-semibold'>
                    {formatQuota(referrals?.invitee_reward ?? 0)}
                  </p>
                  <p className='text-muted-foreground text-xs'>
                    {t(
                      'The invited account receives this on its first paid top-up.'
                    )}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Activity */}
          <Card>
            <CardHeader>
              <CardTitle>{t('Activity')}</CardTitle>
              <CardDescription>
                {t('Accounts that joined through your link.')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue='all'>
                <TabsList>
                  <TabsTrigger value='all'>
                    {t('Latest signups')} ({referrals?.referrals.length ?? 0})
                  </TabsTrigger>
                  <TabsTrigger value='paid'>
                    {t('Paid users')} ({paid.length})
                  </TabsTrigger>
                </TabsList>
                <TabsContent value='all'>
                  <ReferralRows
                    rows={referrals?.referrals ?? []}
                    locale={locale}
                  />
                </TabsContent>
                <TabsContent value='paid'>
                  <ReferralRows rows={paid} locale={locale} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}
