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
import { ClaudeCode, Cline, Codex, HermesAgent, OpenCode } from '@lobehub/icons'
import { Bot, Code2, Package, Terminal } from 'lucide-react'

import { getLobeIcon } from '@/lib/lobe-icon'

import type { ConnectToolId } from '../types'

const ICON_NAMES: Partial<Record<ConnectToolId, string>> = {
  cursor: 'Cursor',
  'copilot-cli': 'GithubCopilot',
  warp: 'Warp',
  openhands: 'OpenHands',
  goose: 'Goose',
  pi: 'Pi',
  'kilo-code': 'KiloCode',
  zed: 'Zed',
  amp: 'Amp',
  'factory-droid': 'Factory',
  'qwen-code': 'Qwen',
  crush: 'Crush',
  'mistral-vibe': 'Mistral',
  'deepseek-harness': 'DeepSeek',
  'kimi-code': 'Kimi',
  'grok-build': 'Grok',
  zcode: 'ZCode',
  'minimax-code': 'Minimax',
}

function ContinueIcon(props: { size?: number | string; className?: string }) {
  const size = props.size ?? 20
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 24 24'
      className={props.className}
      aria-hidden='true'
      fill='none'
    >
      <circle
        cx='12'
        cy='12'
        r='8.4'
        stroke='currentColor'
        strokeWidth='2.4'
        strokeLinecap='round'
        strokeDasharray='42 11'
      />
      <circle cx='12' cy='12' r='3' fill='currentColor' />
    </svg>
  )
}

export function IntegrationIcon(props: {
  id: ConnectToolId
  size?: number
  className?: string
}) {
  const size = props.size ?? 24
  const className = props.className
  switch (props.id) {
    case 'opencode':
      return <OpenCode size={size} className={className} />
    case 'cline-roo':
      return <Cline size={size} className={className} />
    case 'claude-code':
      return <ClaudeCode size={size} className={className} />
    case 'codex':
      return <Codex size={size} className={className} />
    case 'hermes':
      return <HermesAgent size={size} className={className} />
    case 'continue':
      return <ContinueIcon size={size} className={className} />
    case 'aider':
      return <Terminal size={size} className={className} aria-hidden='true' />
    case 'api-sdk':
      return <Code2 size={size} className={className} aria-hidden='true' />
    case 'bundle':
      return <Package size={size} className={className} aria-hidden='true' />
    default: {
      const iconName = ICON_NAMES[props.id]
      if (iconName) return <>{getLobeIcon(iconName, size)}</>
      return <Bot size={size} className={className} aria-hidden='true' />
    }
  }
}
