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
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'
import { Button } from '@/components/ui/button'

interface CTAProps {
  className?: string
  isAuthenticated?: boolean
}

export function CTA(props: CTAProps) {
  const { t } = useTranslation()

  if (props.isAuthenticated) {
    return null
  }

  return (
    <section className='relative z-10 px-6 py-20 md:py-28'>
      <AnimateInView
        className='mx-auto max-w-4xl'
        animation='scale-in'
      >
        <div className='relative overflow-hidden rounded-3xl border border-orange-500/25 bg-gradient-to-br from-orange-500/15 via-amber-500/10 to-transparent px-6 py-14 text-center md:px-16 md:py-20'>
          {/* Orange glow */}
          <div
            aria-hidden
            className='pointer-events-none absolute -top-28 left-1/2 size-80 -translate-x-1/2 rounded-full bg-orange-500/25 blur-3xl'
          />
          <div
            aria-hidden
            className='pointer-events-none absolute -right-20 -bottom-24 size-64 rounded-full bg-amber-400/15 blur-3xl'
          />

          <div className='relative'>
            <h2 className='text-2xl leading-tight font-bold tracking-tight md:text-4xl'>
              {t('Ready to simplify')}
              <br />
              <span className='bg-gradient-to-r from-orange-700 via-orange-600 to-orange-700 bg-clip-text text-transparent dark:from-orange-400 dark:via-amber-300 dark:to-orange-500'>
                {t('your AI integration?')}
              </span>
            </h2>
            <p className='text-muted-foreground/80 mx-auto mt-5 max-w-md text-sm leading-relaxed md:text-base'>
              {t(
                'Create your account in seconds and start routing requests through a single endpoint.'
              )}
            </p>
            <div className='mt-8 flex flex-wrap items-center justify-center gap-3'>
              <Button
                className='group h-11 rounded-xl bg-gradient-to-r from-orange-700 to-orange-600 px-6 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:brightness-110'
                render={<Link to='/sign-up' />}
              >
                {t('Create free account')}
                <ArrowRight className='ml-1.5 size-3.5 transition-transform duration-200 group-hover:translate-x-0.5' />
              </Button>
              <Button
                variant='outline'
                className='border-border/50 hover:border-border hover:bg-muted/50 h-11 rounded-xl px-5 text-sm font-medium'
                render={<Link to='/pricing' />}
              >
                {t('View Pricing')}
              </Button>
            </div>
          </div>
        </div>
      </AnimateInView>
    </section>
  )
}
