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
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PublicLayout } from '@/components/layout'
import { Footer } from '@/components/layout/components/footer'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { PromoBanner } from '@/features/home/components/promo-banner'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { useStatus } from '@/hooks/use-status'
import { useAuthStore } from '@/stores/auth-store'

import { CopyBlock } from './components/copy-block'
import { IntegrationIcon } from './components/integration-icon'
import { CONNECT_UI_COPY, resolveConnectLanguage } from './copy'
import {
  buildConnectGuide,
  CONNECT_CATEGORIES,
  CONNECT_TOOLS,
  isAllowedApiUrl,
  OPENAI_BASE_URL,
} from './data'
import type { ConnectToolId } from './types'

const TOOL_IDS = new Set(CONNECT_TOOLS.map((tool) => tool.id))
const PREFERRED_MODELS = [
  'glm-5.4-abliterated',
  'glm-5.3-abliterated',
  'deepseek-v4.1-flash-1214',
]

function readToolFromHash(): ConnectToolId {
  if (typeof window === 'undefined') return 'opencode'
  const value = window.location.hash.replace(/^#/, '')
  return TOOL_IDS.has(value as ConnectToolId)
    ? (value as ConnectToolId)
    : 'opencode'
}

type VerifyState = {
  status: 'idle' | 'loading' | 'success' | 'error'
  message?: string
}

export function ConnectPage() {
  const { i18n } = useTranslation()
  const lang = resolveConnectLanguage(i18n.resolvedLanguage || i18n.language)
  const copy = CONNECT_UI_COPY[lang]
  const { auth } = useAuthStore()
  const isAuthenticated = Boolean(auth.user)
  const { models, isLoading } = usePricingData(true)
  const { status } = useStatus()

  // The model picker mirrors the admin selection in "Modelos do painel":
  // only models enabled there are offered here.
  const boardModelNames = useMemo(() => {
    const lists = [
      status?.dashboard_models_abliterated,
      status?.dashboard_models_non_abliterated,
    ]
    const names: string[] = []
    const seen = new Set<string>()
    for (const list of lists) {
      if (!Array.isArray(list)) continue
      for (const item of list) {
        if (typeof item !== 'string') continue
        const name = item.trim()
        if (!name || seen.has(name)) continue
        seen.add(name)
        names.push(name)
      }
    }
    return names
  }, [
    status?.dashboard_models_abliterated,
    status?.dashboard_models_non_abliterated,
  ])

  const availableModels = useMemo(() => {
    if (boardModelNames.length === 0) return models
    const allowed = new Set(boardModelNames)
    return models.filter((model) => allowed.has(model.model_name))
  }, [boardModelNames, models])

  const [toolId, setToolId] = useState<ConnectToolId>(readToolFromHash)
  const [modelName, setModelName] = useState<string | null>(null)
  const [apiKey, setApiKey] = useState('')
  const [verifyState, setVerifyState] = useState<VerifyState>({
    status: 'idle',
  })

  useEffect(() => {
    const onHashChange = () => setToolId(readToolFromHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const modelOptions = useMemo(
    () =>
      availableModels.map((model) => ({
        value: model.model_name,
        label: `${model.display_name?.trim() || model.model_name} — ${model.model_name}`,
      })),
    [availableModels]
  )

  const effectiveModelName = useMemo(() => {
    if (availableModels.length === 0) return ''
    if (
      modelName &&
      availableModels.some((model) => model.model_name === modelName)
    ) {
      return modelName
    }
    const preferred = PREFERRED_MODELS.find((name) =>
      availableModels.some((model) => model.model_name === name)
    )
    return preferred ?? availableModels[0].model_name
  }, [availableModels, modelName])

  const selectedModel = useMemo(
    () =>
      availableModels.find((model) => model.model_name === effectiveModelName),
    [availableModels, effectiveModelName]
  )
  const emptyText =
    boardModelNames.length > 0 ? copy.emptyBoardModels : copy.emptyModels
  const activeTool =
    CONNECT_TOOLS.find((tool) => tool.id === toolId) ?? CONNECT_TOOLS[0]
  const categoryTools = CONNECT_TOOLS.filter(
    (tool) => tool.category === activeTool.category
  )
  const guide = useMemo(
    () =>
      selectedModel
        ? buildConnectGuide(activeTool.id, lang, selectedModel)
        : null,
    [activeTool.id, lang, selectedModel]
  )

  const selectTool = (next: ConnectToolId) => {
    setToolId(next)
    window.history.replaceState(null, '', `/connect#${next}`)
  }

  const createKeyHref = isAuthenticated
    ? '/keys'
    : `/sign-in?redirect=${encodeURIComponent('/connect')}`

  const verifyConnection = async () => {
    const key = apiKey.trim()
    if (!key) {
      setVerifyState({ status: 'error', message: copy.verifyMissingKey })
      return
    }
    if (!isAllowedApiUrl(OPENAI_BASE_URL)) {
      setVerifyState({ status: 'error', message: copy.unsafeUrl })
      return
    }
    setVerifyState({ status: 'loading' })
    try {
      const response = await fetch(`${OPENAI_BASE_URL}/models`, {
        headers: { Authorization: `Bearer ${key}` },
        cache: 'no-store',
      })
      if (!response.ok) throw new Error(String(response.status))
      const payload = (await response.json()) as { data?: unknown[] }
      const count = Array.isArray(payload?.data) ? payload.data.length : 0
      setVerifyState({
        status: 'success',
        message: copy.verifyModels.replace('{{count}}', String(count)),
      })
    } catch {
      setVerifyState({ status: 'error', message: copy.verifyError })
    }
  }

  return (
    <PublicLayout showMainContainer={false} topBanner={<PromoBanner />}>
      <div className='home-theme-orange'>
        <section className='relative overflow-hidden px-6 pt-28 pb-16 md:pt-36 md:pb-24'>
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

          <div className='mx-auto max-w-7xl'>
            <div className='max-w-3xl'>
              <p className='text-xs font-semibold tracking-[0.2em] text-orange-500 uppercase dark:text-orange-400'>
                {copy.eyebrow}
              </p>
              <h1 className='mt-3 text-4xl font-extrabold tracking-tight md:text-6xl'>
                {copy.title}
              </h1>
              <p className='text-muted-foreground mt-4 max-w-2xl text-base leading-relaxed'>
                {copy.subtitle}
              </p>
              <div className='mt-6 flex flex-wrap items-center gap-3'>
                <a
                  href='/docs'
                  className='border-border/60 bg-muted/20 inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors hover:border-orange-500/40'
                >
                  {copy.apiDocs}
                </a>
                <span className='text-muted-foreground font-mono text-xs'>
                  {copy.modelsAvailable.replace(
                    '{{count}}',
                    String(availableModels.length)
                  )}
                </span>
              </div>
            </div>

            <div className='mt-10 grid gap-3 md:grid-cols-3'>
              {CONNECT_CATEGORIES.map((category) => {
                const active = category.id === activeTool.category
                return (
                  <button
                    key={category.id}
                    type='button'
                    onClick={() => {
                      const first = CONNECT_TOOLS.find(
                        (tool) => tool.category === category.id
                      )
                      if (first) selectTool(first.id)
                    }}
                    className={`rounded-2xl border p-4 text-left transition-colors ${
                      active
                        ? 'border-orange-500/60 bg-orange-500/10'
                        : 'border-border/50 bg-card/40 hover:border-orange-500/30'
                    }`}
                  >
                    <span className='block text-sm font-semibold'>
                      {category.title[lang]}
                    </span>
                    <span className='text-muted-foreground mt-1 block text-xs leading-relaxed'>
                      {category.description[lang]}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className='mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start'>
              <div className='min-w-0'>
                <div
                  role='tablist'
                  aria-label={copy.steps}
                  className='border-border/50 flex flex-wrap gap-1 border-b'
                >
                  {categoryTools.map((tool) => (
                    <button
                      key={tool.id}
                      type='button'
                      role='tab'
                      aria-selected={tool.id === activeTool.id}
                      onClick={() => selectTool(tool.id)}
                      className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-semibold transition-colors ${
                        tool.id === activeTool.id
                          ? 'border-orange-500 text-orange-500'
                          : 'text-muted-foreground hover:text-foreground border-transparent'
                      }`}
                    >
                      <IntegrationIcon id={tool.id} size={18} />
                      {tool.name}
                    </button>
                  ))}
                </div>

                <div className='border-border/50 bg-card/40 mt-6 rounded-2xl border p-5'>
                  <div className='flex flex-wrap items-baseline justify-between gap-2'>
                    <label
                      htmlFor='connect-model'
                      className='text-muted-foreground font-mono text-[11px] font-semibold tracking-wider uppercase'
                    >
                      {copy.model}
                    </label>
                    <a
                      href='/pricing'
                      className='text-xs font-semibold text-orange-500 underline underline-offset-4'
                    >
                      {copy.comparePrices}
                    </a>
                  </div>
                  <div className='mt-2'>
                    <Combobox
                      id='connect-model'
                      options={modelOptions}
                      value={effectiveModelName || null}
                      onValueChange={(value) => setModelName(value)}
                      placeholder={copy.model}
                      searchPlaceholder={copy.model}
                      emptyText={emptyText}
                      disabled={isLoading || modelOptions.length === 0}
                      className='w-full'
                    />
                  </div>
                  {selectedModel && (
                    <div className='mt-3 flex flex-wrap items-center gap-2'>
                      <span className='text-muted-foreground text-xs'>
                        {copy.selectedModel}:
                      </span>
                      <code className='bg-muted rounded px-1.5 py-0.5 font-mono text-xs'>
                        {selectedModel.model_name}
                      </code>
                    </div>
                  )}
                </div>

                {!guide && (
                  <div className='border-border/50 bg-card/40 text-muted-foreground mt-6 rounded-2xl border p-6 text-center text-sm'>
                    {emptyText}
                  </div>
                )}

                {guide && (
                  <div className='mt-6 space-y-6'>
                    <div>
                      <h2 className='text-xl font-bold tracking-tight'>
                        {guide.name}
                      </h2>
                      <p className='text-muted-foreground mt-1 text-sm'>
                        {guide.summary}
                      </p>
                    </div>

                    {guide.steps.map((step, index) => (
                      <section key={step.title} className='flex gap-3'>
                        <span className='mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 text-xs font-extrabold text-white'>
                          {index + 1}
                        </span>
                        <div className='min-w-0 flex-1'>
                          <h3 className='text-base font-semibold'>
                            {step.title}
                          </h3>
                          <p className='text-muted-foreground mt-1 text-sm leading-relaxed'>
                            {step.description}
                          </p>
                          {step.blocks && (
                            <div className='mt-3 space-y-3'>
                              {step.blocks.map((block) => (
                                <CopyBlock
                                  key={block.label}
                                  label={block.label}
                                  code={block.code}
                                  copyLabel={copy.copy}
                                  copiedLabel={copy.copied}
                                />
                              ))}
                            </div>
                          )}
                          {step.note && (
                            <p className='text-muted-foreground mt-2 text-xs leading-relaxed'>
                              {step.note}
                            </p>
                          )}
                        </div>
                      </section>
                    ))}

                    <section className='rounded-2xl border border-orange-500/30 bg-orange-500/5 p-5'>
                      <div className='flex items-center gap-2'>
                        <Sparkles
                          className='size-4 text-orange-500'
                          aria-hidden='true'
                        />
                        <h3 className='text-base font-semibold'>
                          {copy.aiPromptTitle}
                        </h3>
                      </div>
                      <p className='text-muted-foreground mt-1 text-sm leading-relaxed'>
                        {copy.aiPromptDescription}
                      </p>
                      <div className='mt-3'>
                        <CopyBlock
                          label='Prompt'
                          code={guide.aiPrompt}
                          copyLabel={copy.copy}
                          copiedLabel={copy.copied}
                        />
                      </div>
                    </section>
                  </div>
                )}
              </div>

              <aside className='space-y-4'>
                <div className='border-border/50 bg-card/40 rounded-2xl border p-4'>
                  <div className='flex items-center gap-2'>
                    <ShieldCheck
                      className='size-4 text-orange-500'
                      aria-hidden='true'
                    />
                    <h2 className='text-sm font-semibold'>
                      {copy.sidebar.verification}
                    </h2>
                  </div>
                  <p className='text-muted-foreground mt-1 text-xs leading-relaxed'>
                    {copy.keyHint}
                  </p>
                  <div className='mt-3 space-y-2'>
                    <Input
                      type='password'
                      autoComplete='off'
                      value={apiKey}
                      onChange={(event) => setApiKey(event.target.value)}
                      placeholder={copy.keyPlaceholder}
                      aria-label={copy.keyLabel}
                    />
                    <Button
                      type='button'
                      size='sm'
                      className='w-full'
                      onClick={() => void verifyConnection()}
                      disabled={verifyState.status === 'loading'}
                    >
                      {verifyState.status === 'loading' ? (
                        <Loader2 className='size-4 animate-spin' />
                      ) : (
                        <KeyRound className='size-4' />
                      )}
                      {verifyState.status === 'loading'
                        ? copy.verifying
                        : copy.verify}
                    </Button>
                    <a
                      href={createKeyHref}
                      className='block text-center text-xs font-semibold text-orange-500 underline underline-offset-4 transition-opacity hover:opacity-80'
                    >
                      {copy.createKey}
                    </a>
                  </div>
                  <p className='text-muted-foreground mt-3 flex items-center gap-1.5 font-mono text-[11px]'>
                    {verifyState.status === 'success' && (
                      <CheckCircle2
                        className='size-3.5 text-emerald-500'
                        aria-hidden='true'
                      />
                    )}
                    {verifyState.status === 'error' && (
                      <AlertCircle
                        className='text-destructive size-3.5'
                        aria-hidden='true'
                      />
                    )}
                    {verifyState.message ?? copy.verifyIdle}
                  </p>
                </div>

                <div className='border-border/50 bg-card/40 rounded-2xl border p-4'>
                  <h2 className='text-sm font-semibold'>
                    {copy.sidebar.limits}
                  </h2>
                  <ul className='mt-3 space-y-2 text-xs'>
                    <li>
                      <a
                        href={createKeyHref}
                        className='flex items-center justify-between gap-2 transition-colors hover:text-orange-500'
                      >
                        {copy.sidebar.keys}
                        <span aria-hidden='true'>→</span>
                      </a>
                    </li>
                    <li>
                      <a
                        href='/keys'
                        className='flex items-center justify-between gap-2 transition-colors hover:text-orange-500'
                      >
                        {copy.sidebar.rateLimits}
                        <span aria-hidden='true'>→</span>
                      </a>
                    </li>
                    <li>
                      <a
                        href='/wallet'
                        className='flex items-center justify-between gap-2 transition-colors hover:text-orange-500'
                      >
                        {copy.sidebar.balance}
                        <span aria-hidden='true'>→</span>
                      </a>
                    </li>
                  </ul>
                </div>

                <div className='border-border/50 bg-card/40 rounded-2xl border p-4'>
                  <h2 className='text-sm font-semibold'>
                    {copy.sidebar.endpoints}
                  </h2>
                  <div className='mt-3 space-y-2'>
                    <CopyBlock
                      compact
                      label={copy.sidebar.baseUrl}
                      code={OPENAI_BASE_URL}
                      copyLabel={copy.copy}
                      copiedLabel={copy.copied}
                    />
                    <CopyBlock
                      compact
                      label={copy.sidebar.provider}
                      code='openai-compatible'
                      copyLabel={copy.copy}
                      copiedLabel={copy.copied}
                    />
                    <CopyBlock
                      compact
                      label={copy.sidebar.authHeader}
                      code='Authorization: Bearer <key>'
                      copyLabel={copy.copy}
                      copiedLabel={copy.copied}
                    />
                    <CopyBlock
                      compact
                      label={copy.sidebar.modelsEndpoint}
                      code='GET /v1/models'
                      copyLabel={copy.copy}
                      copiedLabel={copy.copied}
                    />
                  </div>
                </div>

                <div className='border-border/50 bg-card/40 rounded-2xl border p-4'>
                  <h2 className='text-sm font-semibold'>
                    {copy.sidebar.catalog}
                  </h2>
                  <dl className='mt-3 space-y-2 text-xs'>
                    <div className='flex items-center justify-between gap-2'>
                      <dt className='text-muted-foreground'>
                        {copy.sidebar.boardModels}
                      </dt>
                      <dd className='font-mono'>{availableModels.length}</dd>
                    </div>
                    <div className='flex items-center justify-between gap-2'>
                      <dt className='text-muted-foreground'>
                        {copy.sidebar.gatewayModels}
                      </dt>
                      <dd className='font-mono'>{models.length}</dd>
                    </div>
                    <div className='flex items-center justify-between gap-2'>
                      <dt className='text-muted-foreground'>
                        {copy.sidebar.protocol}
                      </dt>
                      <dd className='font-mono'>openai · v1</dd>
                    </div>
                    <div className='flex items-center justify-between gap-2'>
                      <dt className='text-muted-foreground'>
                        {copy.sidebar.streaming}
                      </dt>
                      <dd className='font-mono'>sse</dd>
                    </div>
                  </dl>
                </div>

                <div className='border-border/50 bg-card/40 rounded-2xl border p-4'>
                  <h2 className='text-sm font-semibold'>{copy.sidebar.docs}</h2>
                  <ul className='mt-3 space-y-2 text-xs'>
                    <li>
                      <a
                        href='/docs'
                        className='flex items-center justify-between gap-2 transition-colors hover:text-orange-500'
                      >
                        {copy.sidebar.quickstart}
                        <span aria-hidden='true'>→</span>
                      </a>
                    </li>
                    <li>
                      <a
                        href='/docs#authentication'
                        className='flex items-center justify-between gap-2 transition-colors hover:text-orange-500'
                      >
                        {copy.sidebar.authentication}
                        <span aria-hidden='true'>→</span>
                      </a>
                    </li>
                    <li>
                      <a
                        href='/docs#errors'
                        className='flex items-center justify-between gap-2 transition-colors hover:text-orange-500'
                      >
                        {copy.sidebar.errors}
                        <span aria-hidden='true'>→</span>
                      </a>
                    </li>
                    <li>
                      <a
                        href='/pricing'
                        className='flex items-center justify-between gap-2 transition-colors hover:text-orange-500'
                      >
                        {copy.sidebar.pricing}
                        <span aria-hidden='true'>→</span>
                      </a>
                    </li>
                  </ul>
                </div>

                <div className='border-border/50 bg-card/40 rounded-2xl border p-4'>
                  <h2 className='text-sm font-semibold'>{copy.sidebar.help}</h2>
                  <p className='text-muted-foreground mt-2 text-xs leading-relaxed'>
                    {copy.sidebar.helpText}
                  </p>
                  <a
                    href='/docs'
                    className='mt-3 inline-flex items-center gap-1 text-xs font-semibold text-orange-500 underline underline-offset-4'
                  >
                    {copy.sidebar.support}
                    <span aria-hidden='true'>→</span>
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </PublicLayout>
  )
}
