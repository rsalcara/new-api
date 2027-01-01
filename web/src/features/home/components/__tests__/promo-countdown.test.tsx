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
import { afterEach, describe, expect, it, vi } from 'vitest'

import { PromoCountdown } from '../promo-banner'

describe('promo countdown', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows the remaining time until the deadline', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-01T00:00:00Z'))

    render(<PromoCountdown endsAt='2027-01-01T22:00:23Z' />)

    expect(screen.getByText('Ends in')).toBeInTheDocument()
    expect(screen.getByText('22:00:23')).toBeInTheDocument()
  })

  it('adds the days when more than a day is left', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-01T00:00:00Z'))

    render(<PromoCountdown endsAt='2027-01-03T01:02:03Z' />)

    expect(screen.getByText('2d 01:02:03')).toBeInTheDocument()
  })

  it('renders nothing for an expired or invalid deadline', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-01T00:00:00Z'))

    const { container, rerender } = render(
      <PromoCountdown endsAt='2026-12-31T23:00:00Z' />
    )
    expect(container).toBeEmptyDOMElement()

    rerender(<PromoCountdown endsAt='not-a-date' />)
    expect(container).toBeEmptyDOMElement()
  })
})
