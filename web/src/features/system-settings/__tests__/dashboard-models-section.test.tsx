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
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { api } from '@/lib/api'

import { DashboardModelsSection } from '../content/dashboard-models-section'

const pricingModels = vi.hoisted(() => [
  {
    model_name: 'glm-5.3-abliterated',
    display_name: 'GLM 5.3 Abliterated',
    vendor_name: 'Z.ai',
  },
  {
    model_name: 'deepseek-v4.1-flash-abliterated',
    display_name: 'DeepSeek V4.1 Flash 1214 Abliterated',
    vendor_name: 'DeepSeek',
  },
  {
    model_name: 'qwen4-35b-abliterated',
    display_name: 'Qwen4 35B Abliterated',
    vendor_name: 'Alibaba',
  },
  {
    model_name: 'deepseek-v4.1-flash-fast',
    display_name: 'DeepSeek V4.1 Flash 1017',
    vendor_name: 'DeepSeek',
  },
  {
    model_name: 'minimax-m3.1-flash',
    display_name: 'MiniMax M3.1 Flash',
    vendor_name: 'MiniMax',
  },
])

vi.mock('@/features/pricing/hooks/use-pricing-data', () => ({
  usePricingData: () => ({
    models: pricingModels,
    isLoading: false,
    error: null,
  }),
}))

const savedOrder = JSON.stringify({
  abliterated: ['deepseek-v4.1-flash-abliterated', 'glm-5.3-abliterated'],
  non_abliterated: ['minimax-m3.1-flash', 'deepseek-v4.1-flash-fast'],
})

function renderSection(data = savedOrder) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  render(
    <QueryClientProvider client={client}>
      <DashboardModelsSection data={data} />
    </QueryClientProvider>
  )
}

function orderedNames(listName: string) {
  const list = screen.getByRole('list', { name: listName })
  return within(list)
    .getAllByRole('listitem')
    .map((item) => item.textContent ?? '')
}

beforeEach(() => {
  vi.restoreAllMocks()
  vi.spyOn(api, 'put').mockResolvedValue({ data: { success: true } })
})

describe('DashboardModelsSection ordering', () => {
  it('renders the saved order for each dashboard board', () => {
    renderSection()

    expect(orderedNames('Abliterated models — Display order')).toEqual([
      expect.stringContaining('deepseek-v4.1-flash-abliterated'),
      expect.stringContaining('glm-5.3-abliterated'),
    ])
    expect(orderedNames('Non-abliterated models — Display order')).toEqual([
      expect.stringContaining('minimax-m3.1-flash'),
      expect.stringContaining('deepseek-v4.1-flash-fast'),
    ])
  })

  it('reorders from the drag handle with arrow keys and saves the new order', async () => {
    const user = userEvent.setup()
    renderSection()

    const handle = screen.getByRole('button', {
      name: 'Drag glm-5.3-abliterated to reorder',
    })
    handle.focus()
    await user.keyboard('{ArrowUp}')

    expect(orderedNames('Abliterated models — Display order')).toEqual([
      expect.stringContaining('glm-5.3-abliterated'),
      expect.stringContaining('deepseek-v4.1-flash-abliterated'),
    ])

    await user.click(screen.getByRole('button', { name: 'Save Settings' }))
    await waitFor(() => expect(api.put).toHaveBeenCalled())
    const request = vi.mocked(api.put).mock.calls[0]?.[1] as {
      key: string
      value: string
    }
    expect(request.key).toBe('console_setting.dashboard_models')
    expect(JSON.parse(request.value)).toEqual({
      abliterated: ['glm-5.3-abliterated', 'deepseek-v4.1-flash-abliterated'],
      non_abliterated: ['minimax-m3.1-flash', 'deepseek-v4.1-flash-fast'],
    })
  })

  it('appends checked models to the end and removes them from the order', async () => {
    const user = userEvent.setup()
    renderSection()

    await user.click(
      screen.getByRole('checkbox', { name: /qwen4-35b-abliterated/ })
    )
    expect(orderedNames('Abliterated models — Display order')).toEqual([
      expect.stringContaining('deepseek-v4.1-flash-abliterated'),
      expect.stringContaining('glm-5.3-abliterated'),
      expect.stringContaining('qwen4-35b-abliterated'),
    ])

    await user.click(
      screen.getByRole('button', { name: 'Remove glm-5.3-abliterated' })
    )
    expect(orderedNames('Abliterated models — Display order')).toEqual([
      expect.stringContaining('deepseek-v4.1-flash-abliterated'),
      expect.stringContaining('qwen4-35b-abliterated'),
    ])

    await user.click(screen.getByRole('button', { name: 'Save Settings' }))
    await waitFor(() => expect(api.put).toHaveBeenCalled())
    const request = vi.mocked(api.put).mock.calls[0]?.[1] as {
      value: string
    }
    expect(JSON.parse(request.value).abliterated).toEqual([
      'deepseek-v4.1-flash-abliterated',
      'qwen4-35b-abliterated',
    ])
  })
})
