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
import { ArrowRight, BookOpen, Check, ShieldCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { useStatus } from '@/hooks/use-status'

import type { HomeAccent } from '../../lib/accent'
import { HeroTerminalDemo } from '../hero-terminal-demo'

interface HeroProps {
  className?: string
  isAuthenticated?: boolean
  accent?: HomeAccent
}

export function Hero(props: HeroProps) {
  const { t } = useTranslation()
  const { status } = useStatus()
  const isOriginal = props.accent === 'green'
  const docsUrl =
    (status?.docs_link as string | undefined) || 'https://docs.newapi.pro'

  const renderDocsButton = () => {
    const isExternal = docsUrl.startsWith('http')
    if (isExternal) {
      return (
        <Button
          variant='outline'
          className='group border-border/50 hover:border-border hover:bg-muted/50 inline-flex h-11 items-center gap-1.5 rounded-xl px-5 text-sm font-medium'
          render={
            <a href={docsUrl} target='_blank' rel='noopener noreferrer' />
          }
        >
          <BookOpen className='text-muted-foreground/80 group-hover:text-foreground size-4 transition-colors duration-200' />
          <span>{t('Docs')}</span>
        </Button>
      )
    }
    return (
      <Button
        variant='outline'
        className='group border-border/50 hover:border-border hover:bg-muted/50 inline-flex h-11 items-center gap-1.5 rounded-xl px-5 text-sm font-medium'
        render={<Link to={docsUrl} />}
      >
        <BookOpen className='text-muted-foreground/80 group-hover:text-foreground size-4 transition-colors duration-200' />
        <span>{t('Docs')}</span>
      </Button>
    )
  }

  return (
    <section className='relative z-10 overflow-hidden px-6 pt-28 pb-4 md:pt-36 md:pb-6 lg:pt-40 lg:pb-8'>
      {/* Orange radial glow background (brand identity) */}
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 -z-10 opacity-70 dark:opacity-45'
        style={{
          background: [
            'radial-gradient(ellipse 55% 45% at 12% 8%, rgba(var(--home-glow-1),0.30) 0%, transparent 65%)',
            'radial-gradient(ellipse 45% 40% at 88% 18%, rgba(var(--home-glow-2),0.24) 0%, transparent 70%)',
            'radial-gradient(ellipse 45% 35% at 50% 95%, rgba(var(--home-glow-3),0.14) 0%, transparent 70%)',
          ].join(', '),
        }}
      />
      {/* Grid pattern */}
      <div
        aria-hidden
        className='absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_30%,black_20%,transparent_100%)] bg-[size:4rem_4rem] opacity-[0.08]'
      />

      <div className='mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-8'>
        {/* Left Column: Title, description, actions, model badges */}
        <div className='flex flex-col items-start text-left lg:col-span-6'>
          {/* Top Pill Badge */}
          <div
            className='landing-animate-fade-up mb-5 inline-flex items-center gap-1.5 rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1.5 text-[11px] font-medium text-orange-700 opacity-0 shadow-xs dark:border-orange-400/25 dark:bg-orange-400/10 dark:text-orange-300'
            style={{ animationDelay: '0ms' }}
          >
            <span className='relative flex size-1.5'>
              <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75' />
              <span className='relative inline-flex size-1.5 rounded-full bg-orange-500 dark:bg-orange-400' />
            </span>
            <span>
              {isOriginal
                ? t('Original models')
                : t('Abliterated model specialists')}
            </span>
          </div>

          <h1
            className='landing-animate-fade-up text-[clamp(2.4rem,5vw,3.6rem)] leading-[1.08] font-bold tracking-tight opacity-0'
            style={{ animationDelay: '60ms' }}
          >
            {t('One endpoint.')}
            <br />
            <span className='bg-gradient-to-r from-orange-700 via-orange-600 to-orange-700 bg-clip-text text-transparent dark:from-orange-400 dark:via-amber-300 dark:to-orange-500'>
              {t('Every model.')}
            </span>
          </h1>
          <p
            className='landing-animate-fade-up text-muted-foreground/80 mt-5 max-w-xl text-base leading-relaxed opacity-0 md:text-[15px]'
            style={{ animationDelay: '120ms' }}
          >
            <strong className='text-foreground font-semibold'>
              {isOriginal
                ? t('Original weights from the manufacturers, unmodified.')
                : t('We are specialists in abliterated models.')}
            </strong>{' '}
            {isOriginal
              ? t(
                  'For those who need the model exactly as released — 1M context, vision and smart cache. All through a single OpenAI-compatible API, with automatic failover, transparent per-token billing and a complete dashboard.'
                )
              : t(
                  'We relentlessly test refusals, prompt by prompt, to guarantee precise accuracy — no false positives, no surprises. All through a single OpenAI-compatible API, with automatic failover, transparent per-token billing and a complete dashboard.'
                )}
          </p>

          <div
            className='landing-animate-fade-up mt-8 flex flex-wrap items-center gap-3 opacity-0'
            style={{ animationDelay: '180ms' }}
          >
            {props.isAuthenticated ? (
              <>
                <Button
                  className='group h-11 rounded-xl bg-gradient-to-r from-orange-700 to-orange-600 px-5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:brightness-110'
                  render={<Link to='/dashboard' />}
                >
                  {t('Go to Dashboard')}
                  <ArrowRight className='ml-1.5 size-4 transition-transform duration-200 group-hover:translate-x-0.5' />
                </Button>
                {renderDocsButton()}
              </>
            ) : (
              <>
                <Button
                  className='group h-11 rounded-xl bg-gradient-to-r from-orange-700 to-orange-600 px-5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:brightness-110'
                  render={<Link to='/sign-up' />}
                >
                  {t('Create free account')}
                  <ArrowRight className='ml-1.5 size-4 transition-transform duration-200 group-hover:translate-x-0.5' />
                </Button>
                <Button
                  variant='outline'
                  className='border-border/50 hover:border-border hover:bg-muted/50 h-11 rounded-xl px-5 text-sm font-medium'
                  render={<Link to='/pricing' />}
                >
                  {t('View Pricing')}
                </Button>
                {renderDocsButton()}
              </>
            )}
          </div>

          {/* Compatible + zero-retention hints */}
          <div
            className='landing-animate-fade-up text-muted-foreground/70 mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs opacity-0'
            style={{ animationDelay: '220ms' }}
          >
            <span className='inline-flex items-center gap-1.5'>
              <Check className='size-3.5 text-orange-500' />
              {t('Works with any OpenAI-compatible client')}
            </span>
            <span className='inline-flex items-center gap-1.5'>
              <ShieldCheck className='size-3.5 text-orange-500' />
              {t('Zero data retention — total privacy for your work')}
            </span>
          </div>

          <div
            className='landing-animate-fade-up border-emerald-500/25 bg-emerald-500/[0.08] text-foreground/85 dark:border-emerald-400/20 dark:bg-emerald-400/[0.08] mt-4 flex max-w-xl items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed opacity-0'
            style={{ animationDelay: '260ms' }}
          >
            <ShieldCheck
              className='mt-0.5 size-4 shrink-0 text-emerald-500'
              aria-hidden='true'
            />
            <span>
              {t(
                'All requests are anonymized before forwarding and there is no way to link them to your account or IP address. We have a zero data retention policy.'
              )}
            </span>
          </div>
        </div>

        {/* Right Column: Hero Terminal API Demo */}
        <div
          className='landing-animate-fade-up flex w-full justify-center opacity-0 lg:col-span-6'
          style={{ animationDelay: '320ms' }}
        >
          <HeroTerminalDemo className='mt-8 lg:mt-0' />
        </div>
      </div>
    </section>
  )
}
