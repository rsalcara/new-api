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
import { api } from '@/lib/api'

import type { MyReferralsResponse, ReferralsOverviewResponse } from './types'

export async function getMyReferrals(): Promise<MyReferralsResponse> {
  const res = await api.get<MyReferralsResponse>('/api/user/referrals')
  return res.data
}

export async function getReferralsOverview(): Promise<ReferralsOverviewResponse> {
  const res = await api.get<ReferralsOverviewResponse>(
    '/api/referrals/overview'
  )
  return res.data
}

export async function transferAffQuota(quota: number): Promise<{
  success: boolean
  message?: string
}> {
  const res = await api.post('/api/user/aff_transfer', { quota })
  return res.data
}
