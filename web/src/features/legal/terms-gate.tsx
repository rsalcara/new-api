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
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Check, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { logout } from '@/features/auth/api'
import { useSystemConfig } from '@/hooks/use-system-config'
import { clearAuthenticatedClientState } from '@/lib/auth-session'
import { BRAND_NAME, isDefaultLogo } from '@/lib/constants'
import { handleServerError } from '@/lib/handle-server-error'
import { useAuthStore } from '@/stores/auth-store'

import { acceptTerms } from './api'

type TermsGateProps = {
  /** Terms version the account must accept before the console opens. */
  version: string
}

/**
 * Full-screen acceptance step shown after sign-up and sign-in while the
 * account has not accepted the current legal terms version.
 */
export function TermsGate({ version }: TermsGateProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { logo, systemName } = useSystemConfig()
  const user = useAuthStore((state) => state.auth.user)
  const setUser = useAuthStore((state) => state.auth.setUser)

  const [checked, setChecked] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const logoSrc = isDefaultLogo(logo) ? '/brand/infinitehub-logo.png' : logo
  const brandName = systemName || BRAND_NAME

  const handleAccept = async () => {
    if (!checked || submitting) return
    setSubmitting(true)
    try {
      const response = await acceptTerms()
      if (!response.success || !response.data) {
        handleServerError(response, t('Failed to accept the terms'))
        return
      }
      if (user) {
        setUser({
          ...user,
          terms_accepted_version: response.data.terms_accepted_version,
          terms_accepted_at: response.data.terms_accepted_at,
        })
      }
    } catch (error: unknown) {
      handleServerError(error, t('Failed to accept the terms'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleSignOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    try {
      await logout()
      clearAuthenticatedClientState(queryClient)
      void navigate({ to: '/sign-in', replace: true })
    } catch (error: unknown) {
      handleServerError(error, t('Failed to sign out session'))
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className='bg-background fixed inset-0 z-50 flex items-center justify-center overflow-y-auto px-4 py-10'>
      <div className='border-border/60 bg-card w-full max-w-md rounded-2xl border p-6 shadow-lg'>
        <div className='flex flex-col items-center gap-3 text-center'>
          {logoSrc ? (
            <img
              src={logoSrc as string}
              alt={brandName}
              className='h-9 w-auto object-contain'
            />
          ) : null}
          <h1 className='text-lg font-semibold'>{t('One last step')}</h1>
          <p className='text-muted-foreground text-sm'>
            {t(
              'Confirm the {{brand}} terms to open your dashboard and your API key.',
              { brand: brandName }
            )}
          </p>
        </div>

        <ul className='mt-5 flex flex-col gap-3 text-sm'>
          <li className='flex gap-2'>
            <Check className='mt-0.5 size-4 shrink-0 text-emerald-500' />
            <span>
              <strong className='font-semibold'>
                {t('No training on your data:')}
              </strong>{' '}
              {t('we never use your requests to train our own models.')}
            </span>
          </li>
          <li className='flex gap-2'>
            <Check className='mt-0.5 size-4 shrink-0 text-emerald-500' />
            <span>
              <strong className='font-semibold'>
                {t('Zero data retention:')}
              </strong>{' '}
              {t(
                'we do not store the content of your requests or responses.'
              )}
            </span>
          </li>
          <li className='flex gap-2'>
            <Check className='mt-0.5 size-4 shrink-0 text-emerald-500' />
            <span>
              <strong className='font-semibold'>
                {t('Anonymized before forwarding:')}
              </strong>{' '}
              {t(
                'model providers receive no account identifier and no IP address.'
              )}
            </span>
          </li>
          <li className='flex gap-2'>
            <Check className='mt-0.5 size-4 shrink-0 text-emerald-500' />
            <span>
              <strong className='font-semibold'>
                {t('Business and professional use:')}
              </strong>{' '}
              {t(
                'you must be 18 or older and authorized to accept on behalf of your account.'
              )}
            </span>
          </li>
        </ul>

        <label className='border-border/60 bg-muted/30 mt-5 flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm'>
          <Checkbox
            checked={checked}
            onCheckedChange={(value) => setChecked(value === true)}
            className='mt-0.5'
          />
          <span>
            {t('I agree to the')}{' '}
            <Link to='/legal/terms' className='underline underline-offset-2'>
              {t('Terms of Service')}
            </Link>
            ,{' '}
            <Link to='/legal/aup' className='underline underline-offset-2'>
              {t('Acceptable Use Policy')}
            </Link>{' '}
            {t('and')}{' '}
            <Link to='/legal/privacy' className='underline underline-offset-2'>
              {t('Privacy Policy')}
            </Link>{' '}
            {t('of {{brand}} (effective {{version}}).', {
              brand: brandName,
              version,
            })}
          </span>
        </label>

        <Button
          type='button'
          className='mt-4 w-full'
          disabled={!checked || submitting}
          onClick={() => void handleAccept()}
        >
          {submitting ? <Loader2 className='size-4 animate-spin' /> : null}
          {t('Accept and continue')}
        </Button>

        <div className='text-muted-foreground mt-3 text-center text-xs'>
          {t('Not ready to accept?')}{' '}
          <button
            type='button'
            className='underline underline-offset-2'
            onClick={() => void handleSignOut()}
            disabled={signingOut}
          >
            {t('Sign out')}
          </button>
        </div>
      </div>
    </div>
  )
}
