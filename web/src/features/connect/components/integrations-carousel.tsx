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
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CONNECT_UI_COPY, resolveConnectLanguage } from '../copy'
import { CONNECT_TOOLS } from '../data'
import { IntegrationIcon } from './integration-icon'

export function IntegrationsCarousel() {
  const { i18n } = useTranslation()
  const lang = resolveConnectLanguage(i18n.resolvedLanguage || i18n.language)
  const copy = CONNECT_UI_COPY[lang].carousel
  const trackRef = useRef<HTMLDivElement>(null)
  const dragState = useRef({ active: false, startX: 0, startScroll: 0 })
  const [dragging, setDragging] = useState(false)

  const scrollBy = (direction: number) => {
    trackRef.current?.scrollBy({ left: direction * 360, behavior: 'smooth' })
  }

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
            onPointerDown={(event) => {
              const track = trackRef.current
              if (!track) return
              dragState.current = {
                active: true,
                startX: event.clientX,
                startScroll: track.scrollLeft,
              }
              setDragging(true)
              track.setPointerCapture(event.pointerId)
            }}
            onPointerMove={(event) => {
              const track = trackRef.current
              if (!track || !dragState.current.active) return
              track.scrollLeft =
                dragState.current.startScroll -
                (event.clientX - dragState.current.startX)
            }}
            onPointerUp={(event) => {
              const track = trackRef.current
              dragState.current.active = false
              setDragging(false)
              if (track?.hasPointerCapture(event.pointerId)) {
                track.releasePointerCapture(event.pointerId)
              }
            }}
            onPointerCancel={() => {
              dragState.current.active = false
              setDragging(false)
            }}
            className={`flex snap-x snap-mandatory [scrollbar-width:thin] gap-3 overflow-x-auto pb-3 ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {CONNECT_TOOLS.map((tool) => (
              <a
                key={tool.id}
                href={`/connect#${tool.id}`}
                aria-label={copy.open.replace('{{name}}', tool.name)}
                className='border-border/50 bg-card/40 flex w-44 shrink-0 snap-start flex-col items-center gap-3 rounded-2xl border px-4 py-5 text-center transition-colors hover:border-orange-500/40 sm:w-48'
              >
                <span className='bg-muted/30 text-foreground flex size-12 items-center justify-center rounded-xl'>
                  <IntegrationIcon id={tool.id} size={26} />
                </span>
                <span className='text-sm font-semibold'>{tool.name}</span>
                <span className='text-muted-foreground line-clamp-2 text-xs leading-relaxed'>
                  {tool.summary[lang]}
                </span>
              </a>
            ))}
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
