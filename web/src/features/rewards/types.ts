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
export type ReferralItem = {
  id: number
  /** Masked by the server: the referrer sees that someone joined, not who. */
  username: string
  created_at: number
  /** True once the invited account completed its first paid top-up. */
  rewarded: boolean
}

export type MyReferrals = {
  aff_code: string
  aff_count: number
  aff_quota: number
  aff_history: number
  inviter_reward: number
  invitee_reward: number
  referrals: ReferralItem[]
}

export type MyReferralsResponse = {
  success: boolean
  message?: string
  data?: MyReferrals
}

export type ReferralPartner = {
  id: number
  username: string
  aff_code: string
  signups: number
  conversions: number
  aff_quota: number
  aff_history: number
}

export type ReferralsOverview = {
  inviter_reward: number
  invitee_reward: number
  partners: ReferralPartner[]
}

export type ReferralsOverviewResponse = {
  success: boolean
  message?: string
  data?: ReferralsOverview
}
