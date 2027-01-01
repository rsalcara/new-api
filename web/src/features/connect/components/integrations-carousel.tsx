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
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'

import { CONNECT_UI_COPY, resolveConnectLanguage } from '../copy'
import { CONNECT_TOOLS } from '../data'
import { IntegrationIcon } from './integration-icon'

/** Pixels per animation frame — slow enough to read, fast enough to feel alive. */
const AUTOSCROLL_STEP = 0.6
/** Gap between cards (Tailwind `gap-3`). */
const CARD_GAP = 12
const DRAG_THRESHOLD = 4

export function IntegrationsCarousel() {
  const { i18n } = useTranslation()
  const lang = resolveConnectLanguage(i18n.resolvedLanguage || i18n.language)
  const copy = CONNECT_UI_COPY[lang].carousel
  const trackRef = useRef<HTMLDivElement>(null)
  const firstListRef = useRef<HTMLDivElement>(null)
  const dragState = useRef({ active: false, startX: 0, startScroll: 0 })
  const didDragRef = useRef(false)
  const pausedRef = useRef(false)
  const [dragging, setDragging] = useState(false)
  const [paused, setPaused] = useState(false)

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  useEffect(() => {
    pausedRef.current = paused || dragging
  }, [paused, dragging])

  // Seamless marquee: the list is rendered twice and the scroll position wraps
  // at the width of the first copy, so the motion never jumps.
  useEffect(() => {
    if (prefersReducedMotion) return
    let frame = 0
    const step = () => {
      const track = trackRef.current
      const first = firstListRef.current
      if (track && first && !pausedRef.current && !document.hidden) {
        const wrap = first.offsetWidth + CARD_GAP
        if (wrap > 0) {
          track.scrollLeft += AUTOSCROLL_STEP
          if (track.scrollLeft >= wrap) track.scrollLeft -= wrap
        }
      }
      frame = window.requestAnimationFrame(step)
    }
    frame = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(frame)
  }, [prefersReducedMotion])

  const scrollBy = (direction: number) => {
    trackRef.current?.scrollBy({ left: direction * 360, behavior: 'smooth' })
  }

  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    const track = trackRef.current
    if (!track || event.button !== 0) return
    dragState.current = {
      active: true,
      startX: event.clientX,
      startScroll: track.scrollLeft,
    }
    didDragRef.current = false
  }

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const track = trackRef.current
    if (!track || !dragState.current.active) return
    const delta = event.clientX - dragState.current.startX
    if (Math.abs(delta) > DRAG_THRESHOLD) {
      didDragRef.current = true
      setDragging(true)
    }
    if (didDragRef.current) {
      track.scrollLeft = dragState.current.startScroll - delta
    }
  }

  const stopDrag = () => {
    dragState.current.active = false
    setDragging(false)
  }

  const renderCards = (clone: boolean) =>
    CONNECT_TOOLS.map((tool) => (
      <a
        key={`${clone ? 'clone-' : ''}${tool.id}`}
        href={`/connect#${tool.id}`}
        aria-hidden={clone ? 'true' : undefined}
        tabIndex={clone ? -1 : undefined}
        aria-label={copy.open.replace('{{name}}', tool.name)}
        onClick={(event) => {
          if (didDragRef.current) {
            event.preventDefault()
            didDragRef.current = false
          }
        }}
        className='border-border/50 bg-card/40 flex w-44 shrink-0 flex-col items-center gap-3 rounded-2xl border px-4 py-5 text-center transition-colors hover:border-orange-500/40 sm:w-48'
      >
        <span className='bg-muted/30 text-foreground flex size-12 items-center justify-center rounded-xl'>
          <IntegrationIcon id={tool.id} size={26} />
        </span>
        <span className='text-sm font-semibold'>{tool.name}</span>
        <span className='text-muted-foreground line-clamp-2 text-xs leading-relaxed'>
          {tool.summary[lang]}
        </span>
      </a>
    ))

  return (
    <section className='relative z-10 px-6 pb-16 md:pb-20'>
      <div className='mx-auto max-w-7xl'>
        <div className='text-center'>
          <p className='text-xs font-semibold tracking-[0.2em] text-orange-500 uppercase dark:text-orange-400'>
            {copy.eyebrow}
          </p>
          <h2 className='mt-3 text-2xl font-bold tracking-tight md:text-4xl'>
            {copy.title}
          </h2>
          <a
            href='/connect'
            className='mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-orange-500 underline underline-offset-4 transition-opacity hover:opacity-80 dark:text-orange-400'
          >
            {copy.link}
            <ArrowRight className='size-4' aria-hidden='true' />
          </a>
        </div>

        <div className='relative mt-8'>
          <button
            type='button'
            onClick={() => scrollBy(-1)}
            aria-label={copy.previous}
            className='border-border/60 bg-background/80 absolute top-1/2 -left-3 z-10 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm backdrop-blur hover:border-orange-500/40 md:inline-flex'
          >
            <ArrowLeft className='size-4' aria-hidden='true' />
          </button>

          <div
            ref={trackRef}
            role='region'
            aria-label={copy.title}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => {
              setPaused(false)
              stopDrag()
            }}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={stopDrag}
            className={`flex [scrollbar-width:thin] gap-3 overflow-x-auto pb-3 ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div ref={firstListRef} className='flex shrink-0 gap-3'>
              {renderCards(false)}
            </div>
            <div className='flex shrink-0 gap-3' aria-hidden='true'>
              {renderCards(true)}
            </div>
          </div>

          <button
            type='button'
            onClick={() => scrollBy(1)}
            aria-label={copy.next}
            className='border-border/60 bg-background/80 absolute top-1/2 -right-3 z-10 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm backdrop-blur hover:border-orange-500/40 md:inline-flex'
          >
            <ArrowRight className='size-4' aria-hidden='true' />
          </button>
        </div>
      </div>
    </section>
  )
}
