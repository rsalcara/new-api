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
import assert from 'node:assert/strict'
import { describe, test } from 'vitest'

import {
  getGenerationSeconds,
  getGenerationTokensPerSecond,
  getResponseTimeColor,
} from '../lib/format'

describe('delivery speed', () => {
  test('measures the speed after the first token', () => {
    // 299 tokens streamed in 19s with a 17.4s wait for the first token: the
    // generation window is 1.6s, so the delivery is ~187 t/s, not 16 t/s.
    assert.equal(getGenerationSeconds(19, 17400), 19 - 17.4)
    const tokensPerSecond = getGenerationTokensPerSecond({
      completionTokens: 299,
      useTimeSec: 19,
      firstTokenMs: 17400,
    })
    assert.ok(tokensPerSecond != null)
    assert.ok(Math.abs(tokensPerSecond - 186.875) < 0.001)
  })

  test('falls back to the total duration without a usable first token time', () => {
    assert.equal(getGenerationSeconds(10, null), null)
    assert.equal(getGenerationSeconds(10, 0), null)
    // A first token later than the end of the request is not usable.
    assert.equal(getGenerationSeconds(10, 12000), null)
    assert.equal(
      getGenerationTokensPerSecond({
        completionTokens: 100,
        useTimeSec: 10,
      }),
      10
    )
    // Inconsistent timings report no speed instead of pretending the total
    // duration is the generation window.
    assert.equal(
      getGenerationTokensPerSecond({
        completionTokens: 100,
        useTimeSec: 10,
        firstTokenMs: 12000,
      }),
      null
    )
  })

  test('returns null without output tokens or duration', () => {
    assert.equal(
      getGenerationTokensPerSecond({ completionTokens: 0, useTimeSec: 10 }),
      null
    )
    assert.equal(
      getGenerationTokensPerSecond({ completionTokens: 10, useTimeSec: 0 }),
      null
    )
  })

  test('reports no speed when the whole answer arrives in a burst', () => {
    // 7881 tokens with the first one at 70.4s of a 71s request: everything
    // landed in 0.6s, which is a buffered delivery and not a streaming speed.
    assert.equal(
      getGenerationTokensPerSecond({
        completionTokens: 7881,
        useTimeSec: 71,
        firstTokenMs: 70407,
      }),
      null
    )
  })

  test('prefers the millisecond duration recorded in the log', () => {
    // `use_time` keeps whole seconds, so the real window comes from total_ms.
    const generationSeconds = getGenerationSeconds(71, 70000, 71600)
    assert.ok(generationSeconds != null)
    assert.ok(Math.abs(generationSeconds - 1.6) < 1e-6)

    const tokensPerSecond = getGenerationTokensPerSecond({
      completionTokens: 160,
      useTimeSec: 71,
      firstTokenMs: 70000,
      totalMs: 71600,
    })
    assert.ok(tokensPerSecond != null)
    assert.ok(Math.abs(tokensPerSecond - 100) < 1e-6)
  })

  test('colors the duration by the delivery speed', () => {
    assert.equal(getResponseTimeColor(19, 299), 'warning')
    assert.equal(getResponseTimeColor(19, 299, 17400), 'success')
  })
})
