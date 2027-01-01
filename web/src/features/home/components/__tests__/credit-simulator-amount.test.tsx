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
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { CreditSimulator } from '../sections/credit-simulator'

// Prices in USD per 1M tokens: input 1.30, output 2.60, cache read 0.195.
vi.mock('../../lib/showcase-models', () => {
  const prices: Record<string, number> = {
    input: 1.3,
    output: 2.6,
    cache: 0.195,
  }
  const model = { model_name: 'glm-5.4-abliterated', quota_type: 0 }
  return {
    priceOf: (_model: unknown, type: string) => prices[type] ?? null,
    useShowcaseBoard: (board: string) => ({
      availableRows:
        board === 'abliterated'
          ? [{ id: 'glm-5.4-abliterated', name: 'GLM 5.4 Abliterated' }]
          : [],
      byName: new Map([['glm-5.4-abliterated', model]]),
      isLoading: false,
    }),
  }
})

vi.mock('@tanstack/react-router', () => ({
  Link: (props: { children?: ReactNode; to?: string }) => (
    <a href={props.to}>{props.children}</a>
  ),
}))

describe('credit simulator amount', () => {
  it('starts at US$ 10 and recalculates for a typed amount', async () => {
    const user = userEvent.setup()
    render(<CreditSimulator />)

    const field = screen.getByLabelText('Credit amount')
    expect(field).toHaveValue(10)
    expect(screen.getByText(/US\$ 10 of credit/)).toBeInTheDocument()

    await user.clear(field)
    await user.type(field, '250')

    expect(field).toHaveValue(250)
    expect(screen.getByText(/US\$ 250 of credit/)).toBeInTheDocument()
    // Default mix: 10 input tokens per output token, 90% of inputs cached.
    // Per dollar that is 1.77 M input + 0.18 M output, scaled by the amount.
    expect(screen.getByText(/Input 442\.09 M \+ Output 44\.21 M/)).toBeInTheDocument()
  })

  it('asks for a valid amount instead of showing a budget', async () => {
    const user = userEvent.setup()
    render(<CreditSimulator />)

    await user.clear(screen.getByLabelText('Credit amount'))

    expect(screen.getByText(/Enter an amount between/)).toBeInTheDocument()
    expect(
      screen.queryByText(/of credit · one-time use/)
    ).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Credit amount'), '2000000')
    expect(screen.getByText(/Enter an amount between/)).toBeInTheDocument()
  })

  it('states that the numbers are an estimate', () => {
    render(<CreditSimulator />)

    expect(
      screen.getByText(/Usage estimate: these numbers are approximate/)
    ).toBeInTheDocument()
  })
})
