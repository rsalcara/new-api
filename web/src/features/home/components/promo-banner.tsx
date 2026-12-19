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
import { Link } from '@tanstack/react-router'
import { ArrowRight, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useStatus } from '@/hooks/use-status'

/** Height of the rendered promo strip (matches the `h-9` class below). */
export const PROMO_BANNER_HEIGHT = '2.25rem'

/** Promo banner config exposed by `/api/status` (`banner_enabled` + `banner`). */
export type BannerConfig = {
  badge: string
  text: string
  link: string
  link_text: string
}

const DISMISS_STORAGE_KEY = 'promo-banner-dismissed'

function parseBanner(raw: unknown): BannerConfig | null {
  if (!raw) return null
  let value: unknown = raw
  if (typeof raw === 'string') {
    try {
      value = JSON.parse(raw)
    } catch {
      return null
    }
  }
  if (!value || typeof value !== 'object') return null
  const obj = value as Record<string, unknown>
  const text = typeof obj.text === 'string' ? obj.text.trim() : ''
  if (!text) return null
  return {
    badge: typeof obj.badge === 'string' ? obj.badge.trim() : '',
    text,
    link: typeof obj.link === 'string' ? obj.link.trim() : '',
    link_text: typeof obj.link_text === 'string' ? obj.link_text.trim() : '',
  }
}

function isInternalLink(link: string): boolean {
  return link.startsWith('/') && !link.startsWith('//')
}

function isExternalHttpLink(link: string): boolean {
  return link.startsWith('https://') || link.startsWith('http://')
}

export type PromoBannerController = {
  banner: BannerConfig | null
  visible: boolean
  dismiss: () => void
}

/**
 * Shared state for the promo banner. Used by layouts that need to know
 * whether the banner is visible (to offset the header height) and by the
 * banner component itself.
 */
export function usePromoBanner(): PromoBannerController {
  const { status } = useStatus()
  const banner = useMemo(() => {
    if (!status || status.banner_enabled !== true) return null
    return parseBanner(status.banner)
  }, [status])

  const [dismissedKey, setDismissedKey] = useState<string>(() => {
    try {
      return sessionStorage.getItem(DISMISS_STORAGE_KEY) || ''
    } catch {
      return ''
    }
  })

  const bannerKey = banner ? `${banner.badge}|${banner.text}|${banner.link}` : ''
  const visible = Boolean(banner) && dismissedKey !== bannerKey

  const dismiss = () => {
    if (!bannerKey) return
    try {
      sessionStorage.setItem(DISMISS_STORAGE_KEY, bannerKey)
    } catch {
      /* storage may be unavailable in private mode */
    }
    setDismissedKey(bannerKey)
  }

  return { banner, visible, dismiss }
}

/**
 * Orange promotional strip shown at the very top of the home page and
 * authenticated layout. Configured by admins under
 * System Settings → Content → Top Banner.
 */
export function PromoBanner(props: { controller?: PromoBannerController } = {}) {
  const { t } = useTranslation()
  const internal = usePromoBanner()
  const { banner, visible, dismiss } = props.controller ?? internal

  useEffect(() => {
    const root = document.documentElement
    if (banner && visible) {
      root.style.setProperty('--promo-banner-height', PROMO_BANNER_HEIGHT)
    } else {
      root.style.removeProperty('--promo-banner-height')
    }
    return () => {
      root.style.removeProperty('--promo-banner-height')
    }
  }, [banner, visible])

  if (!banner || !visible) return null

  const hasLink = Boolean(banner.link)
  const inner = (
    <>
      {banner.badge ? (
        <span
          className='rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase shadow-sm'
          style={{ color: 'rgb(var(--home-glow-3, 234, 88, 12))' }}
        >
          {banner.badge}
        </span>
      ) : null}
      <span className='truncate text-sm font-medium'>{banner.text}</span>
      {hasLink ? (
        <span className='inline-flex shrink-0 items-center gap-1 text-sm font-semibold'>
          {banner.link_text ? (
            <span className='hidden sm:inline'>{banner.link_text}</span>
          ) : null}
          <ArrowRight className='size-4 transition-transform duration-200 group-hover:translate-x-0.5' />
        </span>
      ) : null}
    </>
  )

  const linkClassName =
    'group inline-flex min-w-0 items-center justify-center gap-2.5 text-white outline-none focus-visible:underline'

  return (
    <div
      role='region'
      aria-label={t('Promotional banner')}
      className='relative h-9 w-full shrink-0 overflow-hidden text-white'
      style={{
        background:
          'linear-gradient(90deg, rgb(var(--home-glow-3, 234, 88, 12)) 0%, rgb(var(--home-glow-1, 249, 115, 22)) 45%, rgb(var(--home-glow-2, 245, 158, 11)) 100%)',
      }}
    >
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 bg-[radial-gradient(60%_140%_at_50%_0%,rgba(255,255,255,0.28),transparent_60%)]'
      />
      <div className='relative mx-auto flex h-full max-w-7xl items-center justify-center gap-2 px-10'>
        {hasLink && isInternalLink(banner.link) ? (
          <Link to={banner.link} className={linkClassName}>
            {inner}
          </Link>
        ) : hasLink && isExternalHttpLink(banner.link) ? (
          <a
            href={banner.link}
            target='_blank'
            rel='noopener noreferrer'
            className={linkClassName}
          >
            {inner}
          </a>
        ) : (
          <span className='inline-flex min-w-0 items-center justify-center gap-2.5 text-white'>
            {inner}
          </span>
        )}
      </div>
      <button
        type='button'
        onClick={dismiss}
        aria-label={t('Dismiss')}
        className='absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white'
      >
        <X className='size-3.5' />
      </button>
    </div>
  )
}
