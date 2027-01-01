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
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PromoBanner } from '@/features/home/components/promo-banner'
import { isHttpUrl, isLikelyHtml } from '@/lib/content-format'

import type { LegalDocumentResponse } from './types'

type LegalDocumentProps = {
  title: string
  queryKey: string
  fetchDocument: () => Promise<LegalDocumentResponse>
  emptyMessage: string
  /** Summary rendered above the document, right after the title. */
  prepend?: React.ReactNode
}

const LEGAL_MARKDOWN_CLASSES = [
  // Wide tables scroll inside the document instead of squeezing every column
  // into a few words per line, which made the rows ridiculously tall.
  'max-w-none overflow-x-auto text-[15px]',
  '[&>h1:first-child]:hidden',
  '[&_h2]:mt-8 [&_h2]:scroll-mt-28 [&_h2]:border-b [&_h2]:border-border/40 [&_h2]:pb-2 [&_h2]:text-xl [&_h2]:font-bold',
  '[&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-orange-600 dark:[&_h3]:text-orange-300',
  '[&_p]:max-w-[72ch] [&_p]:leading-relaxed [&_p]:text-foreground/80',
  '[&_strong]:font-semibold [&_strong]:text-foreground',
  '[&_a]:text-orange-700 dark:[&_a]:text-orange-400 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:opacity-80',
  '[&_li::marker]:text-orange-500',
  '[&_ul]:pl-5 [&_ol]:pl-5',
  '[&_table]:my-5 [&_table]:w-full [&_table]:min-w-[640px] [&_table]:rounded-xl [&_table]:border [&_table]:border-border/60',
  '[&_thead]:bg-muted/40',
  '[&_th]:border-b [&_th]:border-border/50 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-muted-foreground',
  // Keeps the first column from collapsing to a width that breaks words.
  '[&_th:first-child]:min-w-[11rem] [&_td:first-child]:min-w-[11rem]',
  '[&_td]:border-b [&_td]:border-border/40 [&_td]:px-3 [&_td]:py-2 [&_td]:text-sm [&_td]:align-top]',
  '[&_tr:last-child_td]:border-b-0',
  '[&_blockquote]:rounded-r-lg [&_blockquote]:border-l-2 [&_blockquote]:border-orange-500 [&_blockquote]:bg-orange-500/5 [&_blockquote]:py-2 [&_blockquote]:pl-4',
  '[&_hr]:my-8 [&_hr]:border-border/50',
  '[&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px] [&_code]:text-orange-600 dark:[&_code]:text-orange-300',
].join(' ')

function LegalShell(props: {
  title: string
  prepend?: React.ReactNode
  children: React.ReactNode
}) {
  const { t } = useTranslation()
  return (
    <PublicLayout showMainContainer={false} topBanner={<PromoBanner />}>
      <div className='relative isolate overflow-hidden px-6 pt-28 pb-16 md:pt-36 md:pb-20'>
        {/* Orange glow — same pattern as the docs page */}
        <div
          aria-hidden
          className='pointer-events-none absolute inset-0 -z-10 opacity-60 dark:opacity-40'
          style={{
            background: [
              'radial-gradient(ellipse 55% 45% at 12% 8%, rgba(249,115,22,0.22) 0%, transparent 65%)',
              'radial-gradient(ellipse 45% 40% at 88% 18%, rgba(245,158,11,0.16) 0%, transparent 70%)',
            ].join(', '),
          }}
        />
        <div className='mx-auto max-w-5xl'>
          <nav className='text-muted-foreground mb-6 flex items-center gap-2 text-xs'>
            <Link to='/' className='hover:text-foreground transition-colors'>
              {t('Home')}
            </Link>
            <span className='text-muted-foreground/40'>/</span>
            <span className='text-foreground/80'>{props.title}</span>
          </nav>
          <div className='mb-8 space-y-2'>
            <p className='text-xs font-semibold tracking-[0.2em] text-orange-500 uppercase dark:text-orange-400'>
              {t('Legal')}
            </p>
            <h1 className='text-3xl font-bold tracking-tight md:text-4xl'>
              {props.title}
            </h1>
          </div>
          {props.prepend}
          {props.children}
        </div>
      </div>
      <Footer />
    </PublicLayout>
  )
}

export function LegalDocument({
  title,
  queryKey,
  fetchDocument,
  emptyMessage,
  prepend,
}: LegalDocumentProps) {
  const { t } = useTranslation()
  const { data, isLoading } = useQuery({
    queryKey: [queryKey],
    queryFn: fetchDocument,
    staleTime: 10 * 60 * 1000,
  })

  const rawContent = data?.data?.trim() ?? ''
  const hasContent = rawContent.length > 0
  const isUrl = hasContent && isHttpUrl(rawContent)
  const contentIsHtml = hasContent && isLikelyHtml(rawContent)
  const success = data?.success ?? false

  if (isLoading) {
    return (
      <LegalShell title={title} prepend={prepend}>
        <div className='space-y-4'>
          <Skeleton className='h-4 w-full' />
          <Skeleton className='h-4 w-[92%]' />
          <Skeleton className='h-4 w-[85%]' />
          <Skeleton className='mt-10 h-6 w-[35%]' />
          <Skeleton className='h-4 w-full' />
          <Skeleton className='h-4 w-[88%]' />
          <Skeleton className='h-4 w-[60%]' />
        </div>
      </LegalShell>
    )
  }

  if (!success || !hasContent) {
    return (
      <LegalShell title={title} prepend={prepend}>
        <div className='border-border/50 bg-card/40 flex items-start gap-4 rounded-2xl border p-6'>
          <div className='flex size-11 shrink-0 items-center justify-center rounded-xl border border-orange-500/20 bg-gradient-to-br from-orange-500/15 to-amber-400/10 text-orange-500 dark:text-orange-400'>
            <FileWarning className='size-5' />
          </div>
          <div className='space-y-1'>
            <p className='text-base font-semibold'>{title}</p>
            <p className='text-muted-foreground text-sm'>
              {data?.message || emptyMessage}
            </p>
          </div>
        </div>
      </LegalShell>
    )
  }

  if (isUrl) {
    return (
      <LegalShell title={title} prepend={prepend}>
        <div className='border-border/50 bg-card/40 space-y-4 rounded-2xl border p-6'>
          <p className='text-muted-foreground text-sm'>
            {t(
              'The administrator configured an external link for this document.'
            )}
          </p>
          <Button
            className='h-11 rounded-xl bg-gradient-to-r from-orange-700 to-amber-700 px-5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:brightness-110'
            render={
              <a href={rawContent} target='_blank' rel='noopener noreferrer' />
            }
          >
            {t('View document')}
          </Button>
        </div>
      </LegalShell>
    )
  }

  return (
    <LegalShell title={title} prepend={prepend}>
      {contentIsHtml ? (
        <div className='border-border/50 overflow-x-auto rounded-2xl border'>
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
          className={LEGAL_MARKDOWN_CLASSES}
        />
      )}
    </LegalShell>
  )
}
