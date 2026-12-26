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
import { cn } from '@/lib/utils'

interface LanguageFlagProps {
  code: string
  className?: string
  title?: string
}

/**
 * Inline SVG flags for the interface languages (Windows does not render flag
 * emoji, so emoji would show letter pairs like "BR" instead of the flag).
 */
export function LanguageFlag({ code, className, title }: LanguageFlagProps) {
  const common = {
    viewBox: '0 0 24 16',
    className: cn('shrink-0 rounded-[2px]', className),
    // Inline style: o Button (shadcn) aplica [&_svg]:size-4 e espremiria a bandeira
    style: { width: '1.5rem', height: '1rem', flexShrink: 0 },
    ...(title
      ? { role: 'img' as const, 'aria-label': title }
      : { 'aria-hidden': true as const }),
  }

  switch (code) {
    case 'ptBR':
      return (
        <svg {...common}>
          <rect width='24' height='16' fill='#009c3b' />
          <polygon points='12,1.8 21.6,8 12,14.2 2.4,8' fill='#ffdf00' />
          <circle cx='12' cy='8' r='3' fill='#002776' />
          <path
            d='M9.2 7.4c1.8-.5 3.8-.3 5.6.7'
            stroke='#fff'
            strokeWidth='0.55'
            fill='none'
          />
        </svg>
      )
    case 'en':
      return (
        <svg {...common}>
          <rect width='24' height='16' fill='#fff' />
          {[0, 2, 4, 6, 8, 10, 12].map((i) => (
            <rect key={i} y={i * (16 / 13)} width='24' height={16 / 13} fill='#b22234' />
          ))}
          <rect width='10.5' height='8.6' fill='#3c3b6e' />
          {[1.6, 4.2, 6.8].map((cx) =>
            [1.6, 4.3, 7].map((cy) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r='0.55' fill='#fff' />
            ))
          )}
        </svg>
      )
    case 'fr':
      return (
        <svg {...common}>
          <rect width='8' height='16' fill='#0055a4' />
          <rect x='8' width='8' height='16' fill='#fff' />
          <rect x='16' width='8' height='16' fill='#ef4135' />
        </svg>
      )
    case 'ru':
      return (
        <svg {...common}>
          <rect width='24' height='5.34' fill='#fff' />
          <rect y='5.33' width='24' height='5.34' fill='#0039a6' />
          <rect y='10.66' width='24' height='5.34' fill='#d52b1e' />
        </svg>
      )
    case 'ja':
      return (
        <svg {...common}>
          <rect width='24' height='16' fill='#fff' />
          <circle cx='12' cy='8' r='4.6' fill='#bc002d' />
        </svg>
      )
    case 'vi':
      return (
        <svg {...common}>
          <rect width='24' height='16' fill='#da251d' />
          <polygon
            points='12,3.2 13.4,7 17.4,7 14.2,9.4 15.4,13.4 12,10.9 8.6,13.4 9.8,9.4 6.6,7 10.6,7'
            fill='#ffff00'
          />
        </svg>
      )
    case 'zhCN':
      return (
        <svg {...common}>
          <rect width='24' height='16' fill='#de2910' />
          <polygon
            points='5.2,2.6 6.4,6.1 10.1,6.1 7.1,8.3 8.2,11.8 5.2,9.6 2.2,11.8 3.3,8.3 0.3,6.1 4,6.1'
            fill='#ffde00'
          />
          {[
            [10.4, 2.2],
            [12.3, 4.4],
            [11.4, 7.3],
            [9.4, 5.2],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r='0.75' fill='#ffde00' />
          ))}
        </svg>
      )
    case 'zhTW':
      return (
        <svg {...common}>
          <rect width='24' height='16' fill='#fe0000' />
          <rect width='11.5' height='8.4' fill='#000095' />
          <circle cx='5.75' cy='4.2' r='2.5' fill='#fff' />
          <circle cx='5.75' cy='4.2' r='1.5' fill='#000095' />
        </svg>
      )
    default:
      return null
  }
}
