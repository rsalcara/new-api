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
import { describe, expect, it } from 'vitest'

import {
  buildConnectGuide,
  CONNECT_TOOLS,
  isAllowedApiUrl,
  OPENAI_BASE_URL,
} from '../data'

describe('connect API URL safety', () => {
  it('only allows the public https InfiniteHub API', () => {
    expect(isAllowedApiUrl(OPENAI_BASE_URL)).toBe(true)
    expect(isAllowedApiUrl('https://api.infinitehub.io')).toBe(true)
    expect(isAllowedApiUrl('http://api.infinitehub.io/v1')).toBe(false)
    expect(isAllowedApiUrl('https://localhost/v1')).toBe(false)
    expect(isAllowedApiUrl('https://127.0.0.1/v1')).toBe(false)
    expect(isAllowedApiUrl('https://10.0.0.1/v1')).toBe(false)
    expect(isAllowedApiUrl('https://169.254.169.254/v1')).toBe(false)
    expect(isAllowedApiUrl('not-a-url')).toBe(false)
  })
})

describe('connect guides', () => {
  it('builds every guide without embedding a usable credential', () => {
    const model = { model_name: 'glm-5.4-abliterated' }
    for (const tool of CONNECT_TOOLS) {
      const guide = buildConnectGuide(tool.id, 'pt', model)
      const serialized = JSON.stringify(guide)
      expect(serialized).not.toMatch(/sk-[A-Za-z0-9]{8,}/)
      expect(guide.aiPrompt).toContain('<SUA_CHAVE>')
      expect(guide.steps.length).toBeGreaterThan(0)
    }
  })

  it('keeps the model id in the generated configuration', () => {
    const guide = buildConnectGuide('opencode', 'en', {
      model_name: 'glm-5.4-abliterated',
      display_name: 'GLM 5.4 Abliterated',
    })
    expect(guide.aiPrompt).toContain('glm-5.4-abliterated')
    expect(JSON.stringify(guide.steps)).toContain('glm-5.4-abliterated')
  })
})
