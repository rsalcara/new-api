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
import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

type CopyBlockProps = {
  label: string
  code: string
  copyLabel: string
  copiedLabel: string
  compact?: boolean
}

export function CopyBlock(props: CopyBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(props.code)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = props.code
      textarea.setAttribute('readonly', 'true')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className='border-border/60 bg-background/60 overflow-hidden rounded-xl border'>
      <div className='border-border/50 flex items-center justify-between gap-2 border-b px-3 py-1.5'>
        <span className='text-muted-foreground truncate font-mono text-[11px] font-medium'>
          {props.label}
        </span>
        <button
          type='button'
          onClick={() => void handleCopy()}
          className='text-muted-foreground hover:text-foreground hover:bg-muted/60 inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors'
        >
          {copied ? (
            <Check className='size-3 text-emerald-500' aria-hidden='true' />
          ) : (
            <Copy className='size-3' aria-hidden='true' />
          )}
          {copied ? props.copiedLabel : props.copyLabel}
        </button>
      </div>
      <pre
        className={
          props.compact
            ? 'overflow-x-auto px-3 py-2 font-mono text-[11px] leading-relaxed'
            : 'overflow-x-auto px-3.5 py-3 font-mono text-xs leading-relaxed'
        }
      >
        <code>{props.code}</code>
      </pre>
    </div>
  )
}
