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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { getPricing } from '@/features/pricing/api'
import type { PricingData } from '@/features/pricing/types'

import { PrivacyModel } from '../privacy-model'

vi.mock('@/features/pricing/api', () => ({
  getPricing: vi.fn(),
}))

const CATALOG_MODELS = [
  'alpha-abliterated',
  'beta-abliterated',
  'gamma-abliterated',
]

function pricingWith(models: string[]): PricingData {
  return {
    success: true,
    data: models.map((model_name) => ({
      model_name,
    })) as unknown as PricingData['data'],
    vendors: [],
    group_ratio: {},
    usable_group: {},
    supported_endpoint: {},
    auto_groups: [],
  }
}

function renderSummary() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <PrivacyModel />
    </QueryClientProvider>
  )
}

async function waitForModel(name: string) {
  await waitFor(
    () => {
      expect(screen.getByText(name)).toBeInTheDocument()
    },
    { timeout: 8000 }
  )
}

describe('served models ticker', () => {
  it('cycles through the abliterated models of the catalog', async () => {
    vi.mocked(getPricing).mockResolvedValue(pricingWith(CATALOG_MODELS))
    renderSummary()

    // Names are sorted, so the first one shown is the first of the list.
    expect(await screen.findByText('alpha-abliterated')).toBeInTheDocument()

    await waitForModel('beta-abliterated')
    await waitForModel('gamma-abliterated')
    await waitForModel('alpha-abliterated')
  })

  it('shows a readable name marked for the entrance animation', async () => {
    vi.mocked(getPricing).mockResolvedValue(pricingWith(CATALOG_MODELS))
    renderSummary()

    const name = await screen.findByText('alpha-abliterated')
    expect(name).toHaveAttribute('data-served-model')
    // A stalled animation must never hide the name.
    expect(name.style.opacity).toBe('')
    expect(screen.getByText('Models served')).toBeInTheDocument()
  })

  it('shows only models from our own catalog', async () => {
    vi.mocked(getPricing).mockResolvedValue(
      pricingWith(['gpt-4o', 'claude-opus', 'beta-abliterated'])
    )
    renderSummary()

    expect(await screen.findByText('beta-abliterated')).toBeInTheDocument()
    expect(screen.queryByText('gpt-4o')).not.toBeInTheDocument()
    expect(screen.queryByText('claude-opus')).not.toBeInTheDocument()
  })

  it('falls back to the static list when the catalog cannot be read', async () => {
    vi.mocked(getPricing).mockRejectedValue(new Error('offline'))
    renderSummary()

    expect(
      await screen.findByText('deepseek-v4.1-flash-abliterated')
    ).toBeInTheDocument()
  })
})
