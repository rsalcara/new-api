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
export type ConnectCategoryId = 'agents' | 'apis' | 'bundle'

export type ConnectToolId =
  | 'opencode'
  | 'codex'
  | 'cursor'
  | 'copilot-cli'
  | 'warp'
  | 'hermes'
  | 'cline-roo'
  | 'openhands'
  | 'aider'
  | 'goose'
  | 'pi'
  | 'kilo-code'
  | 'zed'
  | 'amp'
  | 'factory-droid'
  | 'qwen-code'
  | 'crush'
  | 'mistral-vibe'
  | 'deepseek-harness'
  | 'kimi-code'
  | 'grok-build'
  | 'zcode'
  | 'minimax-code'
  | 'claude-code'
  | 'continue'
  | 'api-sdk'
  | 'bundle'

export type ConnectLanguage = 'pt' | 'en'

export type ConnectBlock = {
  label: string
  code: string
}

export type ConnectStep = {
  title: string
  description: string
  blocks?: ConnectBlock[]
  note?: string
}

export type ConnectGuide = {
  id: ConnectToolId
  name: string
  summary: string
  category: ConnectCategoryId
  steps: ConnectStep[]
  aiPrompt: string
}

export type ConnectTool = {
  id: ConnectToolId
  name: string
  category: ConnectCategoryId
  summary: Record<ConnectLanguage, string>
}

export type ConnectModel = {
  model_name: string
  display_name?: string
}
