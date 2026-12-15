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
import {
  Claude,
  ClaudeCode,
  Cline,
  Codex,
  HermesAgent,
  OpenCode,
} from '@lobehub/icons'
import { ArrowRight, Plus } from 'lucide-react'
import type { ComponentType } from 'react'
import { useTranslation } from 'react-i18next'

type ToolIcon = ComponentType<{ size?: number | string; className?: string }>

type Tool = {
  name: string
  icon: ToolIcon
}

/** Continue has no icon in @lobehub/icons — simple ring glyph instead. */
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

const TOOLS: Tool[] = [
  { name: 'OpenCode', icon: OpenCode },
  { name: 'Claude Code', icon: ClaudeCode },
  { name: 'Codex', icon: Codex },
  { name: 'Cline', icon: Cline },
  { name: 'Continue', icon: ContinueIcon },
  { name: 'Claude Desktop', icon: Claude },
  { name: 'Hermes Agent', icon: HermesAgent },
]

const QUICK_LINKS = [
  { href: '/docs', labelKey: 'Agent self setup' },
  { href: '/docs#chat-completions', labelKey: 'Quickstart' },
  { href: '/docs#endpoints', labelLiteral: 'OpenAPI' },
]

export function ToolsCompat() {
  const { t } = useTranslation()

  return (
    <section className='relative z-10 px-6 pb-16 md:pb-20'>
      <div className='mx-auto max-w-7xl'>
        <div className='border-border/50 bg-card/40 relative overflow-hidden rounded-3xl border p-6 md:p-10'>
          <h2 className='text-2xl font-bold tracking-tight md:text-3xl'>
            {t('Compatible with the tools you already use')}
          </h2>
          <p className='text-muted-foreground mt-2 text-sm md:text-base'>
            {t('One key, one base URL. OpenAI and Anthropic compatible.')}
          </p>

          <div className='mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            {TOOLS.map((tool) => {
              const Icon = tool.icon
              return (
                <a
                  key={tool.name}
                  href='/docs'
                  className='border-border/50 bg-background/40 hover:border-orange-500/40 flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors'
                >
                  <span className='bg-muted/30 text-foreground flex size-8 shrink-0 items-center justify-center rounded-lg'>
                    <Icon size={20} />
                  </span>
                  <span className='text-sm font-semibold'>{tool.name}</span>
                </a>
              )
            })}
            <a
              href='/docs'
              className='border-border/60 hover:border-orange-500/40 flex items-center justify-between gap-2 rounded-xl border border-dashed px-4 py-3 transition-colors'
            >
              <span className='flex items-center gap-3'>
                <span className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500'>
                  <Plus className='size-4' />
                </span>
                <span className='text-sm font-medium'>
                  {t('More in the docs')}
                </span>
              </span>
              <ArrowRight className='size-4 shrink-0 text-orange-500' />
            </a>
          </div>

          <div className='mt-6 flex flex-wrap justify-end gap-2'>
            {QUICK_LINKS.map((item) => (
              <a
                key={item.href + (item.labelKey ?? item.labelLiteral)}
                href={item.href}
                className='border-border/50 text-muted-foreground hover:text-foreground hover:border-orange-500/40 inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors'
              >
                {item.labelLiteral ?? t(item.labelKey ?? '')}
                <ArrowRight className='size-3' />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
