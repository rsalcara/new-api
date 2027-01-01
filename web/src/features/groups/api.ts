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
import { requireServerSuccess } from '@/lib/server-error-message'

export type GroupSummaryItem = {
  name: string
  label?: string
  ratio?: number
  topup_ratio?: number
  users: number
  channels: number
  models: number
  tokens: number
  auto_order?: number
  selectable: boolean
  configured: boolean
}

export type GroupSummaryResponse = {
  groups: GroupSummaryItem[]
  auto_groups: string[]
  max_token_auto_groups: number
  default_use_auto_group: boolean
}

type GroupSummaryEnvelope = {
  success: boolean
  message?: string
  data: GroupSummaryResponse
}

export async function getGroupSummary(): Promise<GroupSummaryResponse> {
  const res = await api.get<GroupSummaryEnvelope>('/api/group/summary')
  return requireServerSuccess(res.data).data
}
