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
import { ArrowRight, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { PromoCountdown } from '@/features/home/components/promo-banner'

import { SettingsSwitchField } from '../components/settings-form-layout'
import { SettingsSection } from '../components/settings-section'
import { useUpdateOption } from '../hooks/use-update-option'

type BannerSectionProps = {
  enabled: boolean
  data: string
}

const BANNER_GRADIENT =
  'linear-gradient(90deg,#ea580c 0%,#f97316 45%,#f59e0b 100%)'

/** ISO deadline to the local value a `datetime-local` input expects. */
function isoToLocalInput(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** Local `datetime-local` value to an unambiguous ISO deadline. */
function localInputToIso(value: string): string {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString()
}

export function BannerSection({ enabled, data }: BannerSectionProps) {
  const { t } = useTranslation()
  const updateOption = useUpdateOption()
  const [isEnabled, setIsEnabled] = useState(enabled)
  const [badge, setBadge] = useState('')
  const [text, setText] = useState('')
  const [link, setLink] = useState('')
  const [linkText, setLinkText] = useState('')
  const [endsAt, setEndsAt] = useState('')
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    if (updateOption.isPending || hasChanges) return
    try {
      const parsed = JSON.parse(data || '{}')
      setBadge(typeof parsed.badge === 'string' ? parsed.badge : '')
      setText(typeof parsed.text === 'string' ? parsed.text : '')
      setLink(typeof parsed.link === 'string' ? parsed.link : '')
      setLinkText(typeof parsed.link_text === 'string' ? parsed.link_text : '')
      setEndsAt(
        isoToLocalInput(typeof parsed.ends_at === 'string' ? parsed.ends_at : '')
      )
      setHasChanges(false)
    } catch {
      setBadge('')
      setText('')
      setLink('')
      setLinkText('')
      setEndsAt('')
      setHasChanges(false)
    }
  }, [data, hasChanges, updateOption.isPending])

  useEffect(() => {
    setIsEnabled(enabled)
  }, [enabled])

  const handleToggleEnabled = async (checked: boolean) => {
    try {
      await updateOption.mutateAsync({
        key: 'console_setting.banner_enabled',
        value: checked,
      })
      setIsEnabled(checked)
    } catch {
      // Error toast is handled by useUpdateOption.
    }
  }

  const handleSave = async () => {
    if (!text.trim()) {
      toast.error(t('Banner message text is required'))
      return
    }
    try {
      await updateOption.mutateAsync({
        key: 'console_setting.banner',
        value: JSON.stringify({
          badge: badge.trim(),
          text: text.trim(),
          link: link.trim(),
          link_text: linkText.trim(),
          ends_at: localInputToIso(endsAt),
        }),
      })
      setHasChanges(false)
    } catch {
      // Error toast is handled by useUpdateOption.
    }
  }

  const hasLink = Boolean(link.trim())
  const pending = updateOption.isPending

  return (
    <SettingsSection title={t('Top Banner')}>
      <div className='space-y-4'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <p className='text-muted-foreground text-sm'>
            {t(
              'Promotional bar shown at the top of the home page and dashboard.'
            )}
          </p>
          <SettingsSwitchField
            controlId='banner-enabled'
            checked={isEnabled}
            onCheckedChange={handleToggleEnabled}
            label={t('Enabled')}
            disabled={pending}
            className='py-0'
          />
        </div>

        <div className='space-y-2'>
          <Label>{t('Preview')}</Label>
          <div
            className='flex items-center justify-center gap-2.5 rounded-lg px-4 py-2.5 text-white shadow-sm'
            style={{ background: BANNER_GRADIENT }}
          >
            {badge.trim() && (
              <span className='rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-orange-700 uppercase shadow-sm'>
                {badge.trim()}
              </span>
            )}
            <span className='text-sm font-medium'>
              {text.trim() || t('Your message here')}
            </span>
            {endsAt ? (
              <PromoCountdown endsAt={localInputToIso(endsAt)} />
            ) : null}
            {hasLink && (
              <span className='inline-flex items-center gap-1 text-sm font-semibold'>
                {linkText.trim() ? (
                  <span className='hidden sm:inline'>{linkText.trim()}</span>
                ) : null}
                <ArrowRight className='size-4' aria-hidden='true' />
              </span>
            )}
          </div>
        </div>

        <div className='grid gap-4 sm:grid-cols-2'>
          <div className='space-y-1.5'>
            <Label htmlFor='banner-badge'>{t('Badge text')}</Label>
            <Input
              id='banner-badge'
              value={badge}
              maxLength={30}
              disabled={pending}
              placeholder={t('NEW')}
              onChange={(event) => {
                setBadge(event.target.value)
                setHasChanges(true)
              }}
            />
            <p className='text-muted-foreground text-xs'>
              {t('Optional small label shown before the message.')}
            </p>
          </div>

          <div className='space-y-1.5'>
            <Label htmlFor='banner-link'>{t('Link URL')}</Label>
            <Input
              id='banner-link'
              value={link}
              maxLength={500}
              disabled={pending}
              placeholder='https://... or /pricing'
              onChange={(event) => {
                setLink(event.target.value)
                setHasChanges(true)
              }}
            />
            <p className='text-muted-foreground text-xs'>
              {t(
                'Optional click destination. Use a full URL or an internal path like /pricing.'
              )}
            </p>
          </div>

          <div className='space-y-1.5 sm:col-span-2'>
            <Label htmlFor='banner-text'>{t('Message')}</Label>
            <Textarea
              id='banner-text'
              value={text}
              rows={2}
              maxLength={200}
              disabled={pending}
              placeholder={t('New model available now!')}
              onChange={(event) => {
                setText(event.target.value)
                setHasChanges(true)
              }}
            />
          </div>

          <div className='space-y-1.5'>
            <Label htmlFor='banner-link-text'>{t('Link text')}</Label>
            <Input
              id='banner-link-text'
              value={linkText}
              maxLength={60}
              disabled={pending || !hasLink}
              placeholder={t('Learn more')}
              onChange={(event) => {
                setLinkText(event.target.value)
                setHasChanges(true)
              }}
            />
          </div>

          <div className='space-y-1.5'>
            <Label htmlFor='banner-ends-at'>{t('Ends at')}</Label>
            <Input
              id='banner-ends-at'
              type='datetime-local'
              value={endsAt}
              disabled={pending}
              onChange={(event) => {
                setEndsAt(event.target.value)
                setHasChanges(true)
              }}
            />
            <p className='text-muted-foreground text-xs'>
              {t(
                'Optional countdown shown next to the message. Leave empty to hide it.'
              )}
            </p>
          </div>
        </div>

        <div>
          <Button
            onClick={handleSave}
            size='sm'
            variant='secondary'
            disabled={!hasChanges || updateOption.isPending}
          >
            <Save className='mr-2 h-4 w-4' />
            {updateOption.isPending ? t('Saving...') : t('Save Settings')}
          </Button>
        </div>
      </div>
    </SettingsSection>
  )
}
