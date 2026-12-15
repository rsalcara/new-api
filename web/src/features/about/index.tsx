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
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { FileWarning } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { PublicLayout } from '@/components/layout'
import { Footer } from '@/components/layout/components/footer'
import { RichContent } from '@/components/rich-content'
import { Skeleton } from '@/components/ui/skeleton'
import { PromoBanner } from '@/features/home/components/promo-banner'
import { ModelsShowcase } from '@/features/home/components/sections/models-showcase'
import { useHomeAccent } from '@/features/home/lib/accent'
import { isHttpUrl, isLikelyHtml } from '@/lib/content-format'
import { requireServerSuccess } from '@/lib/server-error-message'
import { useAuthStore } from '@/stores/auth-store'

import { getAboutContent } from './api'
import { resolveAboutContent } from './content'

const ABOUT_MARKDOWN_CLASSES = [
  'max-w-none text-[15px]',
  '[&>h1:first-child]:hidden',
  '[&_h2]:mt-10 [&_h2]:scroll-mt-28 [&_h2]:border-b [&_h2]:border-border/40 [&_h2]:pb-2 [&_h2]:text-xl [&_h2]:font-bold',
  '[&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-orange-600 dark:[&_h3]:text-orange-300',
  '[&_p]:leading-relaxed [&_p]:text-foreground/80',
  '[&_strong]:font-semibold [&_strong]:text-foreground',
  '[&_a]:text-orange-500 dark:[&_a]:text-orange-400 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:opacity-80',
  '[&_li::marker]:text-orange-500',
  '[&_ul]:pl-5 [&_ol]:pl-5',
  '[&_table]:my-5 [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:rounded-xl [&_table]:border [&_table]:border-border/60',
  '[&_thead]:bg-muted/40',
  '[&_th]:border-b [&_th]:border-border/50 [&_th]:px-3.5 [&_th]:py-2.5 [&_th]:text-left [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground',
  '[&_td]:border-b [&_td]:border-border/40 [&_td]:px-3.5 [&_td]:py-2.5 [&_td]:text-sm',
  '[&_blockquote]:rounded-r-lg [&_blockquote]:border-l-2 [&_blockquote]:border-orange-500 [&_blockquote]:bg-orange-500/5 [&_blockquote]:py-2 [&_blockquote]:pl-4',
  '[&_hr]:my-8 [&_hr]:border-border/50',
  '[&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px] [&_code]:text-orange-600 dark:[&_code]:text-orange-300',
].join(' ')

function EmptyAboutState() {
  const { t } = useTranslation()

  return (
    <div className='border-border/50 bg-card/40 flex items-start gap-4 rounded-2xl border p-6'>
      <div className='flex size-11 shrink-0 items-center justify-center rounded-xl border border-orange-500/20 bg-gradient-to-br from-orange-500/15 to-amber-400/10 text-orange-500 dark:text-orange-400'>
        <FileWarning className='size-5' />
      </div>
      <div className='space-y-1'>
        <p className='text-base font-semibold'>{t('No About Content Set')}</p>
        <p className='text-muted-foreground text-sm'>
          {t(
            'The administrator has not configured any about content yet. You can set it in the settings page, supporting HTML or URL.'
          )}
        </p>
      </div>
    </div>
  )
}

export function About() {
  const { t, i18n } = useTranslation()
  const { auth } = useAuthStore()
  const isAuthenticated = !!auth.user
  const [accent, setAccent] = useHomeAccent()
  const { data, isLoading } = useQuery({
    queryKey: ['about-content'],
    queryFn: async () => requireServerSuccess(await getAboutContent()),
  })

  const serverContent = data?.data?.trim() ?? ''
  const rawContent = serverContent
    ? resolveAboutContent(
        serverContent,
        i18n.resolvedLanguage || i18n.language
      )
    : ''
  const hasContent = rawContent.length > 0
  const isUrl = hasContent && isHttpUrl(rawContent)
  const contentIsHtml = hasContent && isLikelyHtml(rawContent)

  return (
    <PublicLayout showMainContainer={false} topBanner={<PromoBanner />}>
      <div
        className={
          accent === 'green' ? 'home-theme-green' : 'home-theme-orange'
        }
      >
        <div className='relative overflow-hidden px-6 pt-28 pb-2 md:pt-36 md:pb-4'>
          {/* Orange/green glow — same pattern as the docs page */}
          <div
            aria-hidden
            className='pointer-events-none absolute inset-0 -z-10 opacity-60 dark:opacity-40'
            style={{
              background: [
                'radial-gradient(ellipse 55% 45% at 12% 8%, rgba(var(--home-glow-1),0.22) 0%, transparent 65%)',
                'radial-gradient(ellipse 45% 40% at 88% 18%, rgba(var(--home-glow-2),0.16) 0%, transparent 70%)',
              ].join(', '),
            }}
          />
          <div className='mx-auto max-w-3xl'>
            <nav className='text-muted-foreground mb-6 flex items-center gap-2 text-xs'>
              <Link to='/' className='hover:text-foreground transition-colors'>
                {t('Home')}
              </Link>
              <span className='text-muted-foreground/40'>/</span>
              <span className='text-foreground/80'>{t('About')}</span>
            </nav>
            <div className='mb-8 space-y-2'>
              <p className='text-xs font-semibold tracking-[0.2em] text-orange-500 uppercase dark:text-orange-400'>
                {t('About')}
              </p>
              <h1 className='text-3xl font-bold tracking-tight md:text-4xl'>
                {t('About InfiniteHub')}
              </h1>
            </div>

            {isLoading && (
              <div className='space-y-4'>
                <Skeleton className='h-4 w-full' />
                <Skeleton className='h-4 w-[92%]' />
                <Skeleton className='h-4 w-[85%]' />
                <Skeleton className='mt-10 h-6 w-[35%]' />
                <Skeleton className='h-4 w-full' />
                <Skeleton className='h-4 w-[70%]' />
              </div>
            )}

            {!isLoading && hasContent && isUrl && (
              <iframe
                src={rawContent}
                className='border-border/50 h-[70vh] w-full rounded-2xl border'
                title={t('About')}
                sandbox='allow-forms allow-popups allow-popups-to-escape-sandbox allow-scripts'
              />
            )}

            {!isLoading &&
              hasContent &&
              !isUrl &&
              (contentIsHtml ? (
                <div className='border-border/50 overflow-hidden rounded-2xl border'>
                  <RichContent
                    mode='html'
                    htmlVariant='isolated'
                    content={rawContent}
                  />
                </div>
              ) : (
                <RichContent
                  mode='markdown'
                  content={rawContent}
                  className={ABOUT_MARKDOWN_CLASSES}
                />
              ))}

            {!isLoading && !hasContent && <EmptyAboutState />}
          </div>
        </div>

        {/* Todos os modelos (abliterated + originais) com preços do cadastro */}
        <ModelsShowcase
          accent={accent}
          onAccentChange={setAccent}
          isAuthenticated={isAuthenticated}
        />
      </div>
      <Footer />
    </PublicLayout>
  )
}
