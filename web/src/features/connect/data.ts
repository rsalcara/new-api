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
import type {
  ConnectCategoryId,
  ConnectGuide,
  ConnectLanguage,
  ConnectModel,
  ConnectStep,
  ConnectTool,
  ConnectToolId,
} from './types'

export const OPENAI_BASE_URL = 'https://api.infinitehub.io/v1'
export const ANTHROPIC_BASE_URL = 'https://api.infinitehub.io'
export const API_KEY_ENV = 'INFINITEHUB_API_KEY'

/**
 * The connect page only talks to the public InfiniteHub API. The allowlist
 * keeps a future refactor from turning a client-side verification request into
 * a request against localhost, loopback, private or reserved addresses.
 */
const ALLOWED_API_HOSTS = new Set(['api.infinitehub.io'])

export function isAllowedApiUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return (
      url.protocol === 'https:' &&
      ALLOWED_API_HOSTS.has(url.hostname.toLowerCase())
    )
  } catch {
    return false
  }
}

if (!isAllowedApiUrl(OPENAI_BASE_URL) || !isAllowedApiUrl(ANTHROPIC_BASE_URL)) {
  throw new Error('Unsafe InfiniteHub API URL')
}

const CONNECT_TOOL_DEFINITIONS: ConnectTool[] = [
  {
    id: 'opencode',
    name: 'OpenCode',
    category: 'agents',
    summary: {
      pt: 'Agente de codificação com provedor OpenAI-compatible.',
      en: 'Coding agent with an OpenAI-compatible provider.',
    },
  },
  {
    id: 'cline-roo',
    name: 'Cline / Roo Code',
    category: 'agents',
    summary: {
      pt: 'Extensões do VS Code usando o provedor OpenAI Compatible.',
      en: 'VS Code extensions using the OpenAI Compatible provider.',
    },
  },
  {
    id: 'aider',
    name: 'Aider',
    category: 'agents',
    summary: {
      pt: 'Agente de terminal com base URL e modelo customizados.',
      en: 'Terminal agent with a custom base URL and model.',
    },
  },
  {
    id: 'continue',
    name: 'Continue',
    category: 'agents',
    summary: {
      pt: 'Assistente de código com provedor OpenAI no config.yaml.',
      en: 'Code assistant with an OpenAI provider in config.yaml.',
    },
  },
  {
    id: 'claude-code',
    name: 'Claude Code',
    category: 'agents',
    summary: {
      pt: 'Agente de terminal usando o endpoint Anthropic-compatible.',
      en: 'Terminal agent using the Anthropic-compatible endpoint.',
    },
  },
  {
    id: 'codex',
    name: 'Codex CLI',
    category: 'agents',
    summary: {
      pt: 'Agente de terminal com provedor customizado no config.toml.',
      en: 'Terminal agent with a custom provider in config.toml.',
    },
  },
  {
    id: 'hermes',
    name: 'Hermes Agent',
    category: 'agents',
    summary: {
      pt: 'Agente autônomo com variáveis OpenAI-compatible.',
      en: 'Autonomous agent with OpenAI-compatible variables.',
    },
  },
  {
    id: 'cursor',
    name: 'Cursor',
    category: 'agents',
    summary: {
      pt: 'Editor com modelos customizados via OpenAI.',
      en: 'Editor with custom models via OpenAI.',
    },
  },
  {
    id: 'copilot-cli',
    name: 'GitHub Copilot CLI',
    category: 'agents',
    summary: {
      pt: 'CLI do GitHub Copilot com provedor customizado.',
      en: 'GitHub Copilot CLI with a custom provider.',
    },
  },
  {
    id: 'warp',
    name: 'Warp',
    category: 'agents',
    summary: {
      pt: 'Terminal com agentes e modelos customizados.',
      en: 'Terminal with agents and custom models.',
    },
  },
  {
    id: 'openhands',
    name: 'OpenHands',
    category: 'agents',
    summary: {
      pt: 'Agente autônomo com provedor OpenAI-compatible.',
      en: 'Autonomous agent with an OpenAI-compatible provider.',
    },
  },
  {
    id: 'goose',
    name: 'Goose',
    category: 'agents',
    summary: {
      pt: 'Agente da Block com provider OpenAI-compatible.',
      en: 'Block agent with an OpenAI-compatible provider.',
    },
  },
  {
    id: 'pi',
    name: 'Pi Coding Agent',
    category: 'agents',
    summary: {
      pt: 'Agente de código com endpoint customizado.',
      en: 'Coding agent with a custom endpoint.',
    },
  },
  {
    id: 'kilo-code',
    name: 'Kilo Code',
    category: 'agents',
    summary: {
      pt: 'Extensão de código com provider OpenAI-compatible.',
      en: 'Code extension with an OpenAI-compatible provider.',
    },
  },
  {
    id: 'zed',
    name: 'Zed Agent',
    category: 'agents',
    summary: {
      pt: 'Editor com agente e provider customizado.',
      en: 'Editor with an agent and a custom provider.',
    },
  },
  {
    id: 'amp',
    name: 'Amp',
    category: 'agents',
    summary: {
      pt: 'Agente da Sourcegraph com provider customizado.',
      en: 'Sourcegraph agent with a custom provider.',
    },
  },
  {
    id: 'factory-droid',
    name: 'Factory Droid',
    category: 'agents',
    summary: {
      pt: 'Agente Factory com provider customizado.',
      en: 'Factory agent with a custom provider.',
    },
  },
  {
    id: 'qwen-code',
    name: 'Qwen Code',
    category: 'agents',
    summary: {
      pt: 'CLI Qwen Code com endpoint OpenAI-compatible.',
      en: 'Qwen Code CLI with an OpenAI-compatible endpoint.',
    },
  },
  {
    id: 'crush',
    name: 'Crush',
    category: 'agents',
    summary: {
      pt: 'Agente Charm com provider customizado.',
      en: 'Charm agent with a custom provider.',
    },
  },
  {
    id: 'mistral-vibe',
    name: 'Mistral Vibe',
    category: 'agents',
    summary: {
      pt: 'CLI Mistral Vibe com provider customizado.',
      en: 'Mistral Vibe CLI with a custom provider.',
    },
  },
  {
    id: 'deepseek-harness',
    name: 'DeepSeek Harness',
    category: 'agents',
    summary: {
      pt: 'Harness DeepSeek com endpoint customizado.',
      en: 'DeepSeek harness with a custom endpoint.',
    },
  },
  {
    id: 'kimi-code',
    name: 'Kimi Code',
    category: 'agents',
    summary: {
      pt: 'CLI Kimi Code com endpoint customizado.',
      en: 'Kimi Code CLI with a custom endpoint.',
    },
  },
  {
    id: 'grok-build',
    name: 'Grok Build',
    category: 'agents',
    summary: {
      pt: 'Agente Grok Build com provider customizado.',
      en: 'Grok Build agent with a custom provider.',
    },
  },
  {
    id: 'zcode',
    name: 'ZCode',
    category: 'agents',
    summary: {
      pt: 'Agente de código com provedor customizado.',
      en: 'Coding agent with a custom provider.',
    },
  },
  {
    id: 'minimax-code',
    name: 'MiniMax Code',
    category: 'agents',
    summary: {
      pt: 'Agente de código da MiniMax com provedor customizado.',
      en: 'MiniMax coding agent with a custom provider.',
    },
  },
  {
    id: 'api-sdk',
    name: 'APIs e SDKs',
    category: 'apis',
    summary: {
      pt: 'cURL, Python, TypeScript ou ambiente shell.',
      en: 'cURL, Python, TypeScript or a shell environment.',
    },
  },
  {
    id: 'bundle',
    name: 'Pacote de conexão',
    category: 'bundle',
    summary: {
      pt: 'Endpoint, provedor, chave e modelo — qualquer cliente.',
      en: 'Endpoint, provider, key and model — any client.',
    },
  },
]

/** Same order as the reference integrations carousel. */
const CONNECT_TOOL_ORDER: ConnectToolId[] = [
  'opencode',
  'codex',
  'cursor',
  'copilot-cli',
  'warp',
  'hermes',
  'cline-roo',
  'openhands',
  'aider',
  'goose',
  'pi',
  'kilo-code',
  'zed',
  'amp',
  'factory-droid',
  'qwen-code',
  'crush',
  'mistral-vibe',
  'deepseek-harness',
  'kimi-code',
  'grok-build',
  'zcode',
  'minimax-code',
  'claude-code',
  'continue',
  'api-sdk',
  'bundle',
]

export const CONNECT_TOOLS: ConnectTool[] = CONNECT_TOOL_ORDER.map((id) =>
  CONNECT_TOOL_DEFINITIONS.find((tool) => tool.id === id)
).filter((tool): tool is ConnectTool => Boolean(tool))

export const CONNECT_CATEGORIES: Array<{
  id: ConnectCategoryId
  title: Record<ConnectLanguage, string>
  description: Record<ConnectLanguage, string>
}> = [
  {
    id: 'agents',
    title: { pt: 'Agente de codificação', en: 'Coding agent' },
    description: {
      pt: 'OpenCode, Cursor, Cline, Aider, Claude Code, Codex e mais',
      en: 'OpenCode, Cursor, Cline, Aider, Claude Code, Codex and more',
    },
  },
  {
    id: 'apis',
    title: { pt: 'APIs e SDKs', en: 'APIs and SDKs' },
    description: {
      pt: 'cURL, Python, TypeScript ou ambiente shell',
      en: 'cURL, Python, TypeScript or a shell environment',
    },
  },
  {
    id: 'bundle',
    title: { pt: 'Pacote de conexão', en: 'Connection bundle' },
    description: {
      pt: 'endpoint, provedor, chave e modelo — qualquer cliente',
      en: 'endpoint, provider, key and model — any client',
    },
  },
]

function modelId(model: ConnectModel): string {
  return model.model_name
}

function modelName(model: ConnectModel): string {
  return model.display_name?.trim() || model.model_name
}

function keyPlaceholder(lang: ConnectLanguage): string {
  return lang === 'pt' ? '<SUA_CHAVE>' : '<YOUR_KEY>'
}

function verifyBlock(envName: string): { label: string; code: string } {
  return {
    label: 'Terminal',
    code: `curl ${OPENAI_BASE_URL}/models \\\n  -H "Authorization: Bearer $${envName}"`,
  }
}

function aiPrompt(
  lang: ConnectLanguage,
  tool: string,
  model: ConnectModel,
  instructions: string[]
): string {
  const id = modelId(model)
  const placeholder = keyPlaceholder(lang)
  if (lang === 'pt') {
    return [
      `Configure ${tool} no meu computador para usar a InfiniteHub.`,
      '',
      `Endpoint OpenAI-compatible: ${OPENAI_BASE_URL}`,
      `Modelo: ${id}`,
      `Chave: use a variável ${API_KEY_ENV} com o placeholder ${placeholder}.`,
      'Nunca peça nem aceite que eu cole a chave real no chat. Eu vou defini-la localmente.',
      '',
      'Faça alterações mínimas e reversíveis, seguindo estas instruções:',
      ...instructions.map((item, index) => `${index + 1}. ${item}`),
      '',
      `Ao final, valide com: curl ${OPENAI_BASE_URL}/models -H "Authorization: Bearer $${API_KEY_ENV}"`,
    ].join('\n')
  }
  return [
    `Configure ${tool} on my computer to use InfiniteHub.`,
    '',
    `OpenAI-compatible endpoint: ${OPENAI_BASE_URL}`,
    `Model: ${id}`,
    `Key: use the ${API_KEY_ENV} variable with the ${placeholder} placeholder.`,
    'Never ask for or accept my real key in the chat. I will set it locally.',
    '',
    'Make minimal, reversible changes and follow these instructions:',
    ...instructions.map((item, index) => `${index + 1}. ${item}`),
    '',
    `When done, validate with: curl ${OPENAI_BASE_URL}/models -H "Authorization: Bearer $${API_KEY_ENV}"`,
  ].join('\n')
}

function keyStep(lang: ConnectLanguage, envName = API_KEY_ENV): ConnectStep {
  const placeholder = keyPlaceholder(lang)
  return {
    title: lang === 'pt' ? 'Defina sua chave de API' : 'Set your API key',
    description:
      lang === 'pt'
        ? `Crie uma chave no console e exporte-a aqui. Os blocos abaixo usam ${envName}.`
        : `Create a key in the console and export it here. The blocks below use ${envName}.`,
    blocks: [
      {
        label: lang === 'pt' ? 'Ambiente Shell' : 'Shell environment',
        code: `export ${envName}="${placeholder}"`,
      },
    ],
    note:
      lang === 'pt'
        ? 'A chave fica apenas no ambiente local; ela não entra nos arquivos de configuração.'
        : 'The key stays in the local environment only; it never goes into configuration files.',
  }
}

function verifyStep(lang: ConnectLanguage, envName = API_KEY_ENV): ConnectStep {
  return {
    title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
    description:
      lang === 'pt'
        ? 'Liste o catálogo servido como verificação de inicialização — o mesmo GET /v1/models que o gateway serve.'
        : 'List the served catalog as a startup check — the same GET /v1/models the gateway serves.',
    blocks: [verifyBlock(envName)],
  }
}

function openCodeGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  const name = modelName(model)
  return {
    id: 'opencode',
    name: 'OpenCode',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente de codificação com provedor OpenAI-compatible.'
        : 'Coding agent with an OpenAI-compatible provider.',
    steps: [
      keyStep(lang),
      {
        title:
          lang === 'pt'
            ? 'Aponte o OpenCode para a InfiniteHub'
            : 'Point OpenCode at InfiniteHub',
        description:
          lang === 'pt'
            ? 'Salve como opencode.json na raiz do projeto, ou mescle o provedor no config global.'
            : 'Save it as opencode.json in the project root, or merge the provider into your global config.',
        blocks: [
          {
            label: 'opencode.json',
            code: JSON.stringify(
              {
                $schema: 'https://opencode.ai/config.json',
                model: `infinitehub/${id}`,
                providers: {
                  infinitehub: {
                    name: 'InfiniteHub',
                    env: [API_KEY_ENV],
                    package: '@opencode/ai/providers/openai-compatible',
                    settings: { baseURL: OPENAI_BASE_URL },
                    models: { [id]: { name, modelID: id } },
                  },
                },
              },
              null,
              2
            ),
          },
        ],
      },
      verifyStep(lang),
    ],
    aiPrompt: aiPrompt(lang, 'OpenCode', model, [
      lang === 'pt'
        ? 'Crie ou atualize o opencode.json na raiz do projeto com um provedor chamado infinitehub.'
        : 'Create or update opencode.json in the project root with a provider named infinitehub.',
      lang === 'pt'
        ? `Use package @opencode/ai/providers/openai-compatible, baseURL ${OPENAI_BASE_URL}, env ${API_KEY_ENV} e o modelo ${id} com modelID.`
        : `Use package @opencode/ai/providers/openai-compatible, baseURL ${OPENAI_BASE_URL}, env ${API_KEY_ENV} and model ${id} with modelID.`,
      lang === 'pt'
        ? 'Defina model como infinitehub/<id do modelo> e mantenha a chave fora do arquivo.'
        : 'Set model to infinitehub/<model id> and keep the key out of the file.',
    ]),
  }
}

function clineRooGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'cline-roo',
    name: 'Cline / Roo Code',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Extensões do VS Code usando o provedor OpenAI Compatible.'
        : 'VS Code extensions using the OpenAI Compatible provider.',
    steps: [
      keyStep(lang),
      {
        title:
          lang === 'pt'
            ? 'Configure o provedor OpenAI Compatible'
            : 'Configure the OpenAI Compatible provider',
        description:
          lang === 'pt'
            ? 'Abra as configurações do Cline ou Roo Code e preencha os campos abaixo.'
            : 'Open the Cline or Roo Code settings and fill in the fields below.',
        blocks: [
          {
            label: lang === 'pt' ? 'Campos do provedor' : 'Provider fields',
            code: [
              `Provider: OpenAI Compatible`,
              `Base URL: ${OPENAI_BASE_URL}`,
              `API Key: ${keyPlaceholder(lang)}`,
              `Model ID: ${id}`,
            ].join('\n'),
          },
          {
            label: 'Cline CLI',
            code: `cline auth -p openai-compatible -k "${keyPlaceholder(lang)}" -m "${id}" -b "${OPENAI_BASE_URL}"`,
          },
          {
            label:
              lang === 'pt'
                ? 'Roo Code (importação JSON)'
                : 'Roo Code (JSON import)',
            code: JSON.stringify(
              {
                providerProfiles: {
                  currentApiConfigName: 'infinitehub',
                  apiConfigs: {
                    infinitehub: {
                      apiProvider: 'openai',
                      openAiBaseUrl: OPENAI_BASE_URL,
                      openAiApiKey: keyPlaceholder(lang),
                      openAiModelId: id,
                    },
                  },
                },
                globalSettings: {},
              },
              null,
              2
            ),
          },
        ],
        note:
          lang === 'pt'
            ? 'Cole a chave apenas no campo do provedor; ela não deve ir para o repositório. No Roo Code, o modelo precisa suportar tool calling nativo.'
            : 'Paste the key only in the provider field; it must not go into the repository. In Roo Code the model must support native tool calling.',
      },
      verifyStep(lang),
    ],
    aiPrompt: aiPrompt(lang, 'Cline / Roo Code', model, [
      lang === 'pt'
        ? 'Abra as configurações da extensão e selecione o provedor OpenAI Compatible.'
        : 'Open the extension settings and select the OpenAI Compatible provider.',
      lang === 'pt'
        ? `Preencha Base URL ${OPENAI_BASE_URL}, Model ID ${id} e a chave no campo próprio.`
        : `Fill Base URL ${OPENAI_BASE_URL}, Model ID ${id} and the key in its own field.`,
      lang === 'pt'
        ? 'Se a extensão não permitir automação, mostre exatamente quais campos eu devo preencher.'
        : 'If the extension cannot be automated, show exactly which fields I must fill in.',
    ]),
  }
}

function aiderGuide(lang: ConnectLanguage, model: ConnectModel): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'aider',
    name: 'Aider',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente de terminal com base URL e modelo customizados.'
        : 'Terminal agent with a custom base URL and model.',
    steps: [
      {
        title:
          lang === 'pt'
            ? 'Defina a chave e a base URL'
            : 'Set the key and base URL',
        description:
          lang === 'pt'
            ? 'O Aider usa as variáveis padrão do cliente OpenAI.'
            : 'Aider uses the standard OpenAI client variables.',
        blocks: [
          {
            label: lang === 'pt' ? 'Ambiente Shell' : 'Shell environment',
            code: [
              `export OPENAI_API_BASE="${OPENAI_BASE_URL}"`,
              `export OPENAI_API_KEY="${keyPlaceholder(lang)}"`,
            ].join('\n'),
          },
        ],
      },
      {
        title:
          lang === 'pt'
            ? 'Informe o modelo da InfiniteHub'
            : 'Set the InfiniteHub model',
        description:
          lang === 'pt'
            ? 'Use o prefixo openai/ para que o Aider trate o modelo como OpenAI-compatible.'
            : 'Use the openai/ prefix so Aider treats the model as OpenAI-compatible.',
        blocks: [
          {
            label: lang === 'pt' ? 'Terminal' : 'Terminal',
            code: `aider --model openai/${id}`,
          },
          {
            label: '.aider.conf.yml',
            code: [
              `openai-api-base: ${OPENAI_BASE_URL}`,
              `model: openai/${id}`,
            ].join('\n'),
          },
        ],
      },
      verifyStep(lang, 'OPENAI_API_KEY'),
    ],
    aiPrompt: aiPrompt(lang, 'Aider', model, [
      lang === 'pt'
        ? 'Defina OPENAI_API_BASE e OPENAI_API_KEY no ambiente local.'
        : 'Set OPENAI_API_BASE and OPENAI_API_KEY in the local environment.',
      lang === 'pt'
        ? `Use o modelo openai/${id} no comando ou no .aider.conf.yml.`
        : `Use model openai/${id} in the command or in .aider.conf.yml.`,
    ]),
  }
}

function continueGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'continue',
    name: 'Continue',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Assistente de código com provedor OpenAI no config.yaml.'
        : 'Code assistant with an OpenAI provider in config.yaml.',
    steps: [
      keyStep(lang),
      {
        title:
          lang === 'pt'
            ? 'Adicione o provedor InfiniteHub'
            : 'Add the InfiniteHub provider',
        description:
          lang === 'pt'
            ? 'Edite ~/.continue/config.yaml e mantenha a chave em um segredo do Continue.'
            : 'Edit ~/.continue/config.yaml and keep the key in a Continue secret.',
        blocks: [
          {
            label: '~/.continue/config.yaml',
            code: [
              'name: InfiniteHub',
              'version: 0.0.1',
              'schema: v1',
              'models:',
              '  - name: InfiniteHub',
              '    provider: openai',
              `    model: ${id}`,
              `    apiBase: ${OPENAI_BASE_URL}`,
              `    apiKey: \${{ secrets.${API_KEY_ENV} }}`,
              '    useResponsesApi: false',
            ].join('\n'),
          },
        ],
        note:
          lang === 'pt'
            ? 'Se a extensão não resolver o segredo, cole a chave apenas no campo apiKey local e nunca versione o arquivo.'
            : 'If the extension cannot resolve the secret, paste the key only in the local apiKey field and never commit the file.',
      },
      verifyStep(lang),
    ],
    aiPrompt: aiPrompt(lang, 'Continue', model, [
      lang === 'pt'
        ? 'Atualize ~/.continue/config.yaml com um modelo provider openai.'
        : 'Update ~/.continue/config.yaml with an openai provider model.',
      lang === 'pt'
        ? `Use model ${id}, apiBase ${OPENAI_BASE_URL} e apiKey apontando para o segredo ${API_KEY_ENV}.`
        : `Use model ${id}, apiBase ${OPENAI_BASE_URL} and apiKey pointing at the ${API_KEY_ENV} secret.`,
    ]),
  }
}

function claudeCodeGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'claude-code',
    name: 'Claude Code',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente de terminal usando o endpoint Anthropic-compatible.'
        : 'Terminal agent using the Anthropic-compatible endpoint.',
    steps: [
      {
        title:
          lang === 'pt'
            ? 'Defina a chave e o endpoint Anthropic'
            : 'Set the key and Anthropic endpoint',
        description:
          lang === 'pt'
            ? 'O Claude Code usa o endpoint compatível com a API da Anthropic.'
            : 'Claude Code uses the Anthropic-compatible API endpoint.',
        blocks: [
          {
            label: lang === 'pt' ? 'Ambiente Shell' : 'Shell environment',
            code: [
              `export ANTHROPIC_BASE_URL="${ANTHROPIC_BASE_URL}"`,
              `export ANTHROPIC_AUTH_TOKEN="${keyPlaceholder(lang)}"`,
              `export ANTHROPIC_MODEL="${id}"`,
              'export CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY=1',
            ].join('\n'),
          },
        ],
      },
      {
        title: lang === 'pt' ? 'Inicie o Claude Code' : 'Start Claude Code',
        description:
          lang === 'pt'
            ? 'Com as variáveis exportadas, o agente já usa o gateway da InfiniteHub.'
            : 'With the variables exported, the agent already uses the InfiniteHub gateway.',
        blocks: [{ label: 'Terminal', code: 'claude' }],
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Valide o endpoint Anthropic-compatible com uma mensagem curta.'
            : 'Validate the Anthropic-compatible endpoint with a short message.',
        blocks: [
          {
            label: 'Terminal',
            code: [
              `curl ${ANTHROPIC_BASE_URL}/v1/messages \\`,
              '  -H "Authorization: Bearer $ANTHROPIC_AUTH_TOKEN" \\',
              '  -H "anthropic-version: 2023-06-01" \\',
              '  -H "content-type: application/json" \\',
              `  -d '{"model":"${id}","max_tokens":64,"messages":[{"role":"user","content":"ping"}]}'`,
            ].join('\n'),
          },
        ],
      },
    ],
    aiPrompt: aiPrompt(lang, 'Claude Code', model, [
      lang === 'pt'
        ? `Exporte ANTHROPIC_BASE_URL ${ANTHROPIC_BASE_URL}, ANTHROPIC_AUTH_TOKEN e ANTHROPIC_MODEL ${id}.`
        : `Export ANTHROPIC_BASE_URL ${ANTHROPIC_BASE_URL}, ANTHROPIC_AUTH_TOKEN and ANTHROPIC_MODEL ${id}.`,
      lang === 'pt'
        ? 'Não grave a chave em arquivos; mantenha-a apenas no ambiente.'
        : 'Do not write the key into files; keep it in the environment only.',
    ]),
  }
}

function codexGuide(lang: ConnectLanguage, model: ConnectModel): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'codex',
    name: 'Codex CLI',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente de terminal com provedor customizado no config.toml.'
        : 'Terminal agent with a custom provider in config.toml.',
    steps: [
      keyStep(lang),
      {
        title:
          lang === 'pt'
            ? 'Registre o provedor InfiniteHub'
            : 'Register the InfiniteHub provider',
        description:
          lang === 'pt'
            ? 'Adicione o provedor ao ~/.codex/config.toml e mantenha a chave em uma variável de ambiente.'
            : 'Add the provider to ~/.codex/config.toml and keep the key in an environment variable.',
        blocks: [
          {
            label: '~/.codex/config.toml',
            code: [
              `model = "${id}"`,
              'model_provider = "infinitehub"',
              '',
              '[model_providers.infinitehub]',
              'name = "InfiniteHub"',
              `base_url = "${OPENAI_BASE_URL}"`,
              `env_key = "${API_KEY_ENV}"`,
              'wire_api = "responses"',
            ].join('\n'),
          },
        ],
        note:
          lang === 'pt'
            ? 'O config.toml de projeto é ignorado para model_provider; use o arquivo global.'
            : 'A project config.toml is ignored for model_provider; use the global file.',
      },
      verifyStep(lang),
    ],
    aiPrompt: aiPrompt(lang, 'Codex CLI', model, [
      lang === 'pt'
        ? 'Atualize ~/.codex/config.toml com um model_provider chamado infinitehub.'
        : 'Update ~/.codex/config.toml with a model_provider named infinitehub.',
      lang === 'pt'
        ? `Use base_url ${OPENAI_BASE_URL}, env_key ${API_KEY_ENV} e model ${id}.`
        : `Use base_url ${OPENAI_BASE_URL}, env_key ${API_KEY_ENV} and model ${id}.`,
    ]),
  }
}

function hermesGuide(lang: ConnectLanguage, model: ConnectModel): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'hermes',
    name: 'Hermes Agent',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente autônomo com variáveis OpenAI-compatible.'
        : 'Autonomous agent with OpenAI-compatible variables.',
    steps: [
      keyStep(lang),
      {
        title:
          lang === 'pt'
            ? 'Registre o provedor customizado'
            : 'Register the custom provider',
        description:
          lang === 'pt'
            ? 'Edite ~/.hermes/config.yaml e mantenha a chave em uma variável de ambiente.'
            : 'Edit ~/.hermes/config.yaml and keep the key in an environment variable.',
        blocks: [
          {
            label: '~/.hermes/config.yaml',
            code: [
              'model:',
              `  default: ${id}`,
              '  provider: custom',
              `  base_url: ${OPENAI_BASE_URL}`,
              `  key_env: ${API_KEY_ENV}`,
            ].join('\n'),
          },
        ],
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Confirme o provider ativo e teste o catálogo do gateway.'
            : 'Confirm the active provider and test the gateway catalog.',
        blocks: [
          {
            label: 'Terminal',
            code: [
              'hermes config get model',
              'hermes doctor',
              `curl ${OPENAI_BASE_URL}/models -H "Authorization: Bearer $${API_KEY_ENV}"`,
            ].join('\n'),
          },
        ],
      },
    ],
    aiPrompt: aiPrompt(lang, 'Hermes Agent', model, [
      lang === 'pt'
        ? 'Atualize ~/.hermes/config.yaml com model.provider custom.'
        : 'Update ~/.hermes/config.yaml with model.provider custom.',
      lang === 'pt'
        ? `Use base_url ${OPENAI_BASE_URL}, key_env ${API_KEY_ENV} e model.default ${id}.`
        : `Use base_url ${OPENAI_BASE_URL}, key_env ${API_KEY_ENV} and model.default ${id}.`,
    ]),
  }
}

function apiSdkGuide(lang: ConnectLanguage, model: ConnectModel): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'api-sdk',
    name: lang === 'pt' ? 'APIs e SDKs' : 'APIs and SDKs',
    category: 'apis',
    summary:
      lang === 'pt'
        ? 'cURL, Python, TypeScript ou ambiente shell.'
        : 'cURL, Python, TypeScript or a shell environment.',
    steps: [
      keyStep(lang),
      {
        title: lang === 'pt' ? 'Chame o endpoint' : 'Call the endpoint',
        description:
          lang === 'pt'
            ? 'O gateway é compatível com a API OpenAI v1.'
            : 'The gateway is compatible with the OpenAI v1 API.',
        blocks: [
          {
            label: 'cURL',
            code: [
              `curl ${OPENAI_BASE_URL}/chat/completions \\`,
              `  -H "Authorization: Bearer $${API_KEY_ENV}" \\`,
              '  -H "Content-Type: application/json" \\',
              `  -d '{"model":"${id}","messages":[{"role":"user","content":"Olá!"}],"stream":true}'`,
            ].join('\n'),
          },
          {
            label: 'Python',
            code: [
              'import os',
              'from openai import OpenAI',
              '',
              'client = OpenAI(',
              `    base_url="${OPENAI_BASE_URL}",`,
              `    api_key=os.environ["${API_KEY_ENV}"],`,
              ')',
              '',
              `stream = client.chat.completions.create(`,
              `    model="${id}",`,
              '    messages=[{"role": "user", "content": "Olá!"}],',
              '    stream=True,',
              ')',
              'for chunk in stream:',
              '    print(chunk.choices[0].delta.content or "", end="")',
            ].join('\n'),
          },
          {
            label: 'TypeScript',
            code: [
              "import OpenAI from 'openai'",
              '',
              'const client = new OpenAI({',
              `  baseURL: '${OPENAI_BASE_URL}',`,
              `  apiKey: process.env.${API_KEY_ENV},`,
              '})',
              '',
              'const stream = await client.chat.completions.create({',
              `  model: '${id}',`,
              "  messages: [{ role: 'user', content: 'Olá!' }],",
              '  stream: true,',
              '})',
              '',
              'for await (const chunk of stream) {',
              '  process.stdout.write(chunk.choices[0]?.delta?.content ?? "")',
              '}',
            ].join('\n'),
          },
        ],
      },
      verifyStep(lang),
    ],
    aiPrompt: aiPrompt(lang, 'um cliente OpenAI-compatible', model, [
      lang === 'pt'
        ? `Use a base URL ${OPENAI_BASE_URL} e o modelo ${id}.`
        : `Use base URL ${OPENAI_BASE_URL} and model ${id}.`,
      lang === 'pt'
        ? 'Mantenha a chave em variável de ambiente e nunca no código.'
        : 'Keep the key in an environment variable and never in the code.',
    ]),
  }
}

function bundleGuide(lang: ConnectLanguage, model: ConnectModel): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'bundle',
    name: lang === 'pt' ? 'Pacote de conexão' : 'Connection bundle',
    category: 'bundle',
    summary:
      lang === 'pt'
        ? 'Endpoint, provedor, chave e modelo — qualquer cliente.'
        : 'Endpoint, provider, key and model — any client.',
    steps: [
      {
        title:
          lang === 'pt' ? 'Copie os quatro valores' : 'Copy the four values',
        description:
          lang === 'pt'
            ? 'Qualquer cliente compatível com OpenAI precisa apenas destes dados.'
            : 'Any OpenAI-compatible client only needs these values.',
        blocks: [
          {
            label: lang === 'pt' ? 'Pacote' : 'Bundle',
            code: JSON.stringify(
              {
                provider: 'openai-compatible',
                base_url: OPENAI_BASE_URL,
                api_key_env: API_KEY_ENV,
                model: id,
                protocol: 'openai-v1',
                streaming: true,
              },
              null,
              2
            ),
          },
        ],
      },
      {
        title:
          lang === 'pt'
            ? 'Defina a chave no ambiente'
            : 'Set the key in the environment',
        description:
          lang === 'pt'
            ? 'O pacote referencia a variável; a chave nunca entra no JSON.'
            : 'The bundle references the variable; the key never goes into the JSON.',
        blocks: [
          {
            label: lang === 'pt' ? 'Ambiente Shell' : 'Shell environment',
            code: `export ${API_KEY_ENV}="${keyPlaceholder(lang)}"`,
          },
        ],
      },
      verifyStep(lang),
    ],
    aiPrompt: aiPrompt(lang, 'meu cliente', model, [
      lang === 'pt'
        ? `Configure o cliente para o endpoint ${OPENAI_BASE_URL} e o modelo ${id}.`
        : `Configure the client for endpoint ${OPENAI_BASE_URL} and model ${id}.`,
      lang === 'pt'
        ? `Leia a chave da variável ${API_KEY_ENV}; nunca a escreva em arquivos.`
        : `Read the key from the ${API_KEY_ENV} variable; never write it into files.`,
    ]),
  }
}

function cursorGuide(lang: ConnectLanguage, model: ConnectModel): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'cursor',
    name: 'Cursor',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'O Cursor não aceita endpoint customizado; use um CLI compatível no terminal.'
        : 'Cursor does not accept a custom endpoint; use a compatible CLI in its terminal.',
    steps: [
      {
        title:
          lang === 'pt'
            ? 'O Cursor não tem Base URL customizada'
            : 'Cursor has no custom Base URL',
        description:
          lang === 'pt'
            ? 'A documentação atual oferece BYOK apenas para OpenAI, Anthropic, Google, Azure OpenAI e Bedrock. Não existe campo de endpoint OpenAI-compatible.'
            : 'The current documentation only offers BYOK for OpenAI, Anthropic, Google, Azure OpenAI and Bedrock. There is no OpenAI-compatible endpoint field.',
        blocks: [
          {
            label: lang === 'pt' ? 'Limitação' : 'Limitation',
            code: [
              'Base URL: não disponível / not available',
              'Endpoint OpenAI-compatible: não suportado / not supported',
            ].join('\n'),
          },
        ],
      },
      {
        title:
          lang === 'pt'
            ? 'Use um agente compatível no terminal integrado'
            : 'Use a compatible agent in the integrated terminal',
        description:
          lang === 'pt'
            ? 'Rode no terminal do Cursor um CLI que aceite endpoint OpenAI-compatible (Copilot CLI, Aider, OpenHands).'
            : 'Run a CLI that accepts an OpenAI-compatible endpoint in the Cursor terminal (Copilot CLI, Aider, OpenHands).',
        blocks: [
          {
            label: lang === 'pt' ? 'Pacote de conexão' : 'Connection bundle',
            code: JSON.stringify(
              {
                provider: 'openai-compatible',
                base_url: OPENAI_BASE_URL,
                api_key_env: API_KEY_ENV,
                model: id,
              },
              null,
              2
            ),
          },
        ],
      },
      verifyStep(lang),
    ],
    aiPrompt: aiPrompt(
      lang,
      'um CLI compatível com OpenAI (por exemplo Copilot CLI ou Aider)',
      model,
      [
        lang === 'pt'
          ? 'O Cursor não aceita Base URL customizada; não tente forçar.'
          : 'Cursor does not accept a custom Base URL; do not try to force it.',
        lang === 'pt'
          ? `Instale e configure no terminal integrado um CLI com endpoint ${OPENAI_BASE_URL} e modelo ${id}.`
          : `Install and configure a CLI in the integrated terminal with endpoint ${OPENAI_BASE_URL} and model ${id}.`,
      ]
    ),
  }
}

function copilotCliGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'copilot-cli',
    name: 'GitHub Copilot CLI',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'CLI do GitHub Copilot com provedor customizado.'
        : 'GitHub Copilot CLI with a custom provider.',
    steps: [
      {
        title:
          lang === 'pt'
            ? 'Defina o provedor por variáveis'
            : 'Set the provider through variables',
        description:
          lang === 'pt'
            ? 'O Copilot CLI aceita qualquer endpoint OpenAI-compatible via COPILOT_PROVIDER_*.'
            : 'Copilot CLI accepts any OpenAI-compatible endpoint through COPILOT_PROVIDER_*.',
        blocks: [
          {
            label: lang === 'pt' ? 'Ambiente Shell' : 'Shell environment',
            code: [
              'export COPILOT_PROVIDER_TYPE=openai',
              `export COPILOT_PROVIDER_BASE_URL="${OPENAI_BASE_URL}"`,
              `export COPILOT_PROVIDER_API_KEY="${keyPlaceholder(lang)}"`,
              `export COPILOT_MODEL="${id}"`,
              'copilot',
            ].join('\n'),
          },
        ],
      },
      {
        title:
          lang === 'pt' ? 'Ou use providers.json' : 'Or use providers.json',
        description:
          lang === 'pt'
            ? 'O arquivo ~/.copilot/providers.json tem precedência sobre as variáveis.'
            : 'The ~/.copilot/providers.json file takes precedence over the variables.',
        blocks: [
          {
            label: '~/.copilot/providers.json',
            code: JSON.stringify(
              {
                providers: [
                  {
                    name: 'infinitehub',
                    type: 'openai',
                    baseUrl: OPENAI_BASE_URL,
                    apiKeyCommand:
                      'seu-gerenciador-de-segredos read infinitehub',
                  },
                ],
                models: [
                  { id, provider: 'infinitehub', maxPromptTokens: 128000 },
                ],
              },
              null,
              2
            ),
          },
        ],
        note:
          lang === 'pt'
            ? 'Com apiKeyCommand o CLI não consulta /v1/models; declare os modelos. O modelo precisa suportar tool calling e streaming.'
            : 'With apiKeyCommand the CLI does not query /v1/models; declare the models. The model must support tool calling and streaming.',
      },
      verifyStep(lang, 'COPILOT_PROVIDER_API_KEY'),
    ],
    aiPrompt: aiPrompt(lang, 'GitHub Copilot CLI', model, [
      lang === 'pt'
        ? `Defina COPILOT_PROVIDER_TYPE=openai, COPILOT_PROVIDER_BASE_URL=${OPENAI_BASE_URL} e COPILOT_MODEL=${id}.`
        : `Set COPILOT_PROVIDER_TYPE=openai, COPILOT_PROVIDER_BASE_URL=${OPENAI_BASE_URL} and COPILOT_MODEL=${id}.`,
      lang === 'pt'
        ? 'Use COPILOT_PROVIDER_API_KEY ou apiKeyCommand; nunca grave a chave em texto puro no repositório.'
        : 'Use COPILOT_PROVIDER_API_KEY or apiKeyCommand; never write the key in plain text in the repository.',
    ]),
  }
}

function warpGuide(lang: ConnectLanguage, model: ConnectModel): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'warp',
    name: 'Warp',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Terminal com endpoint de inferência customizado (app desktop).'
        : 'Terminal with a custom inference endpoint (desktop app).',
    steps: [
      {
        title:
          lang === 'pt'
            ? 'Adicione o endpoint no app desktop'
            : 'Add the endpoint in the desktop app',
        description:
          lang === 'pt'
            ? 'Abra Settings, procure por inference endpoint e preencha os campos.'
            : 'Open Settings, search for inference endpoint and fill in the fields.',
        blocks: [
          {
            label: lang === 'pt' ? 'Campos do endpoint' : 'Endpoint fields',
            code: [
              `Endpoint: ${OPENAI_BASE_URL}`,
              `API Key: ${keyPlaceholder(lang)}`,
              `Model ID: ${id}`,
            ].join('\n'),
          },
        ],
        note:
          lang === 'pt'
            ? 'O endpoint precisa ser público HTTPS: o Warp envia as requisições pelos servidores dele e rejeita localhost/redes privadas.'
            : 'The endpoint must be public HTTPS: Warp sends requests through its own servers and rejects localhost/private networks.',
      },
      verifyStep(lang),
    ],
    aiPrompt: aiPrompt(lang, 'Warp', model, [
      lang === 'pt'
        ? `Cadastre o endpoint ${OPENAI_BASE_URL} em Settings → inference endpoint.`
        : `Register endpoint ${OPENAI_BASE_URL} in Settings → inference endpoint.`,
      lang === 'pt'
        ? `Use o Model ID ${id}; o endpoint precisa ser público HTTPS.`
        : `Use Model ID ${id}; the endpoint must be public HTTPS.`,
    ]),
  }
}

function openHandsGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'openhands',
    name: 'OpenHands',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente autônomo com provedor OpenAI-compatible.'
        : 'Autonomous agent with an OpenAI-compatible provider.',
    steps: [
      {
        title:
          lang === 'pt'
            ? 'Defina as variáveis do LLM'
            : 'Set the LLM variables',
        description:
          lang === 'pt'
            ? 'O OpenHands usa LLM_MODEL, LLM_BASE_URL e LLM_API_KEY.'
            : 'OpenHands uses LLM_MODEL, LLM_BASE_URL and LLM_API_KEY.',
        blocks: [
          {
            label: lang === 'pt' ? 'Ambiente Shell' : 'Shell environment',
            code: [
              `export LLM_MODEL="openai/${id}"`,
              `export LLM_BASE_URL="${OPENAI_BASE_URL}"`,
              `export LLM_API_KEY="${keyPlaceholder(lang)}"`,
            ].join('\n'),
          },
        ],
      },
      {
        title:
          lang === 'pt' ? 'Ou preencha na interface' : 'Or fill it in the UI',
        description:
          lang === 'pt'
            ? 'Agent Canvas → Settings → LLM → aba Advanced.'
            : 'Agent Canvas → Settings → LLM → Advanced tab.',
        blocks: [
          {
            label: lang === 'pt' ? 'Campos' : 'Fields',
            code: [
              'Provider: OpenAI',
              `Base URL: ${OPENAI_BASE_URL}`,
              `Model: openai/${id}`,
              `API Key: ${keyPlaceholder(lang)}`,
            ].join('\n'),
          },
        ],
      },
      verifyStep(lang, 'LLM_API_KEY'),
    ],
    aiPrompt: aiPrompt(lang, 'OpenHands', model, [
      lang === 'pt'
        ? `Defina LLM_MODEL=openai/${id}, LLM_BASE_URL=${OPENAI_BASE_URL} e LLM_API_KEY.`
        : `Set LLM_MODEL=openai/${id}, LLM_BASE_URL=${OPENAI_BASE_URL} and LLM_API_KEY.`,
      lang === 'pt'
        ? 'O endpoint precisa ser alcançável a partir do backend do OpenHands.'
        : 'The endpoint must be reachable from the OpenHands backend.',
    ]),
  }
}

function gooseGuide(lang: ConnectLanguage, model: ConnectModel): ConnectGuide {
  const id = modelId(model)
  const envName = 'CUSTOM_INFINITEHUB_API_KEY'
  return {
    id: 'goose',
    name: 'Goose',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente da Block com provider OpenAI-compatible.'
        : 'Block agent with an OpenAI-compatible provider.',
    steps: [
      {
        title: lang === 'pt' ? 'Defina a chave' : 'Set the key',
        description:
          lang === 'pt'
            ? 'O provider customizado lê a chave do nome definido em api_key_env.'
            : 'The custom provider reads the key from the name defined in api_key_env.',
        blocks: [
          {
            label: lang === 'pt' ? 'Ambiente Shell' : 'Shell environment',
            code: `export ${envName}="${keyPlaceholder(lang)}"`,
          },
        ],
      },
      {
        title:
          lang === 'pt'
            ? 'Crie o provider customizado'
            : 'Create the custom provider',
        description:
          lang === 'pt'
            ? 'Salve em ~/.config/goose/custom_providers/infinitehub.json.'
            : 'Save it at ~/.config/goose/custom_providers/infinitehub.json.',
        blocks: [
          {
            label: 'infinitehub.json',
            code: JSON.stringify(
              {
                name: 'custom_infinitehub',
                engine: 'openai',
                display_name: 'InfiniteHub',
                api_key_env: envName,
                base_url: OPENAI_BASE_URL,
                models: [{ name: id, context_limit: 128000 }],
                supports_streaming: true,
                requires_auth: true,
              },
              null,
              2
            ),
          },
        ],
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Rode um teste curto com o provider e o modelo configurados.'
            : 'Run a short test with the configured provider and model.',
        blocks: [
          {
            label: 'Terminal',
            code: `goose run --provider custom_infinitehub --model ${id} -t "ping"`,
          },
        ],
      },
    ],
    aiPrompt: aiPrompt(lang, 'Goose', model, [
      lang === 'pt'
        ? 'Crie o provider custom_infinitehub em ~/.config/goose/custom_providers/.'
        : 'Create the custom_infinitehub provider in ~/.config/goose/custom_providers/.',
      lang === 'pt'
        ? `Use engine openai, base_url ${OPENAI_BASE_URL}, api_key_env ${envName} e o modelo ${id}.`
        : `Use engine openai, base_url ${OPENAI_BASE_URL}, api_key_env ${envName} and model ${id}.`,
    ]),
  }
}

function piGuide(lang: ConnectLanguage, model: ConnectModel): ConnectGuide {
  const id = modelId(model)
  const name = modelName(model)
  return {
    id: 'pi',
    name: 'Pi Coding Agent',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente de código com endpoint customizado.'
        : 'Coding agent with a custom endpoint.',
    steps: [
      keyStep(lang),
      {
        title: lang === 'pt' ? 'Registre o provider' : 'Register the provider',
        description:
          lang === 'pt'
            ? 'Edite ~/.pi/agent/models.json. O campo api é obrigatório.'
            : 'Edit ~/.pi/agent/models.json. The api field is required.',
        blocks: [
          {
            label: '~/.pi/agent/models.json',
            code: JSON.stringify(
              {
                $schema: 'https://pi.dev/schemas/models.schema.json',
                providers: {
                  infinitehub: {
                    name: 'InfiniteHub',
                    baseUrl: OPENAI_BASE_URL,
                    api: 'openai-completions',
                    apiKey: `$${API_KEY_ENV}`,
                    models: [
                      {
                        id,
                        name,
                        contextWindow: 128000,
                        maxTokens: 16384,
                        cost: {
                          input: 0,
                          output: 0,
                          cacheRead: 0,
                          cacheWrite: 0,
                        },
                      },
                    ],
                  },
                },
              },
              null,
              2
            ),
          },
        ],
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Liste os modelos do provider e envie um teste curto.'
            : 'List the provider models and send a short test.',
        blocks: [
          {
            label: 'Terminal',
            code: [
              'pi --list-models infinitehub',
              `pi --model infinitehub/${id} -p "ping"`,
            ].join('\n'),
          },
        ],
      },
    ],
    aiPrompt: aiPrompt(lang, 'Pi Coding Agent', model, [
      lang === 'pt'
        ? 'Atualize ~/.pi/agent/models.json com um provider chamado infinitehub.'
        : 'Update ~/.pi/agent/models.json with a provider named infinitehub.',
      lang === 'pt'
        ? `Use api openai-completions, baseUrl ${OPENAI_BASE_URL}, apiKey $${API_KEY_ENV} e o modelo ${id}.`
        : `Use api openai-completions, baseUrl ${OPENAI_BASE_URL}, apiKey $${API_KEY_ENV} and model ${id}.`,
    ]),
  }
}

function kiloCodeGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  const name = modelName(model)
  return {
    id: 'kilo-code',
    name: 'Kilo Code',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Extensão/CLI de código com provider OpenAI-compatible.'
        : 'Code extension/CLI with an OpenAI-compatible provider.',
    steps: [
      keyStep(lang),
      {
        title: lang === 'pt' ? 'Registre o provider' : 'Register the provider',
        description:
          lang === 'pt'
            ? 'Edite ~/.config/kilo/kilo.jsonc (ou kilo.json). A base URL deve terminar em /v1.'
            : 'Edit ~/.config/kilo/kilo.jsonc (or kilo.json). The base URL must end with /v1.',
        blocks: [
          {
            label: '~/.config/kilo/kilo.jsonc',
            code: `{
  "$schema": "https://app.kilo.ai/config.json",
  "model": "infinitehub/${id}",
  "provider": {
    "infinitehub": {
      "options": {
        "apiKey": "{env:${API_KEY_ENV}}",
        "baseURL": "${OPENAI_BASE_URL}",
        "timeout": 300000
      },
      "models": {
        "${id}": {
          "name": "${name}",
          "tool_call": true,
          "limit": { "context": 128000, "output": 16384 }
        }
      }
    }
  }
}`,
          },
        ],
        note:
          lang === 'pt'
            ? '{env:VAR} só resolve em config confiável (global ou KILO_CONFIG); não use em arquivo de projeto versionado.'
            : '{env:VAR} only resolves in trusted config (global or KILO_CONFIG); do not use it in a versioned project file.',
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Liste os modelos do provider configurado.'
            : 'List the models of the configured provider.',
        blocks: [{ label: 'Terminal', code: 'kilo models infinitehub' }],
      },
    ],
    aiPrompt: aiPrompt(lang, 'Kilo Code', model, [
      lang === 'pt'
        ? 'Atualize ~/.config/kilo/kilo.jsonc com um provider infinitehub.'
        : 'Update ~/.config/kilo/kilo.jsonc with an infinitehub provider.',
      lang === 'pt'
        ? `Use baseURL ${OPENAI_BASE_URL}, apiKey {env:${API_KEY_ENV}} e o modelo ${id}.`
        : `Use baseURL ${OPENAI_BASE_URL}, apiKey {env:${API_KEY_ENV}} and model ${id}.`,
    ]),
  }
}

function zedGuide(lang: ConnectLanguage, model: ConnectModel): ConnectGuide {
  const id = modelId(model)
  const name = modelName(model)
  const envName = 'INFINITEHUB_API_KEY'
  return {
    id: 'zed',
    name: 'Zed Agent',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Editor com agente e provider OpenAI-compatible.'
        : 'Editor with an agent and an OpenAI-compatible provider.',
    steps: [
      {
        title: lang === 'pt' ? 'Defina a chave' : 'Set the key',
        description:
          lang === 'pt'
            ? 'O Zed gera o nome da variável a partir do provider id (infinitehub → INFINITEHUB_API_KEY).'
            : 'Zed derives the variable name from the provider id (infinitehub → INFINITEHUB_API_KEY).',
        blocks: [
          {
            label: lang === 'pt' ? 'Ambiente Shell' : 'Shell environment',
            code: `export ${envName}="${keyPlaceholder(lang)}"`,
          },
        ],
      },
      {
        title:
          lang === 'pt'
            ? 'Registre o provider OpenAI-compatible'
            : 'Register the OpenAI-compatible provider',
        description:
          lang === 'pt'
            ? 'Edite ~/.config/zed/settings.json (ou %APPDATA%\\Zed\\settings.json no Windows).'
            : 'Edit ~/.config/zed/settings.json (or %APPDATA%\\Zed\\settings.json on Windows).',
        blocks: [
          {
            label: 'settings.json',
            code: JSON.stringify(
              {
                language_models: {
                  openai_compatible: {
                    infinitehub: {
                      api_url: OPENAI_BASE_URL,
                      available_models: [
                        { name: id, display_name: name, max_tokens: 128000 },
                      ],
                    },
                  },
                },
              },
              null,
              2
            ),
          },
        ],
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Abra Settings → AI → LLM Providers e selecione o modelo no Agent Panel.'
            : 'Open Settings → AI → LLM Providers and select the model in the Agent Panel.',
        blocks: [verifyBlock(envName)],
      },
    ],
    aiPrompt: aiPrompt(lang, 'Zed Agent', model, [
      lang === 'pt'
        ? 'Adicione um provider openai_compatible chamado infinitehub no settings.json do Zed.'
        : 'Add an openai_compatible provider named infinitehub in Zed settings.json.',
      lang === 'pt'
        ? `Use api_url ${OPENAI_BASE_URL}, o modelo ${id} e a variável ${envName}.`
        : `Use api_url ${OPENAI_BASE_URL}, model ${id} and the ${envName} variable.`,
    ]),
  }
}

function ampGuide(lang: ConnectLanguage, model: ConnectModel): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'amp',
    name: 'Amp',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente da Sourcegraph com provider customizado (configuração na conta).'
        : 'Sourcegraph agent with a custom provider (account-level configuration).',
    steps: [
      {
        title:
          lang === 'pt'
            ? 'Configure no Model Routing da sua conta'
            : 'Configure it in your account Model Routing',
        description:
          lang === 'pt'
            ? 'A configuração do provider é server-side: ampcode.com/settings → Model Routing → Add Provider → Custom URL.'
            : 'The provider configuration is server-side: ampcode.com/settings → Model Routing → Add Provider → Custom URL.',
        blocks: [
          {
            label: lang === 'pt' ? 'Campos da conexão' : 'Connection fields',
            code: [
              `Format: chat-completions`,
              `Base URL: ${OPENAI_BASE_URL}`,
              `API Key: ${keyPlaceholder(lang)}`,
              `Model mapping: */*  (ou openai/<id> -> ${id})`,
            ].join('\n'),
          },
        ],
        note:
          lang === 'pt'
            ? 'O Amp envia as requisições a partir dos próprios servidores; endpoints privados/localhost não funcionam.'
            : 'Amp sends requests from its own servers; private/localhost endpoints do not work.',
      },
      {
        title:
          lang === 'pt'
            ? 'Ou use a CLI de providers'
            : 'Or use the providers CLI',
        description:
          lang === 'pt'
            ? 'A CLI cria a conexão; a chave é informada no formulário da conexão.'
            : 'The CLI creates the connection; the key is entered in the connection form.',
        blocks: [
          {
            label: 'Terminal',
            code: [
              'amp config model-providers setup-guide custom-url',
              `amp config model-providers add-router custom-url --base-url ${OPENAI_BASE_URL}`,
            ].join('\n'),
          },
        ],
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Liste e teste a conexão configurada.'
            : 'List and test the configured connection.',
        blocks: [
          {
            label: 'Terminal',
            code: [
              'amp config model-providers list',
              'amp config model-providers test <connection-id>',
            ].join('\n'),
          },
        ],
      },
    ],
    aiPrompt: aiPrompt(lang, 'Amp', model, [
      lang === 'pt'
        ? 'A configuração do Amp é server-side; me guie pelo Model Routing da conta.'
        : 'Amp configuration is server-side; guide me through the account Model Routing.',
      lang === 'pt'
        ? `Use base URL ${OPENAI_BASE_URL}, formato chat-completions e o modelo ${id}.`
        : `Use base URL ${OPENAI_BASE_URL}, chat-completions format and model ${id}.`,
    ]),
  }
}

function factoryDroidGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  const name = modelName(model)
  return {
    id: 'factory-droid',
    name: 'Factory Droid',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente Factory com modelos customizados (BYOK).'
        : 'Factory agent with custom models (BYOK).',
    steps: [
      keyStep(lang),
      {
        title:
          lang === 'pt'
            ? 'Adicione o modelo customizado'
            : 'Add the custom model',
        description:
          lang === 'pt'
            ? 'Edite ~/.factory/settings.json na chave customModels.'
            : 'Edit ~/.factory/settings.json under customModels.',
        blocks: [
          {
            label: '~/.factory/settings.json',
            code: JSON.stringify(
              {
                customModels: [
                  {
                    model: id,
                    displayName: name,
                    baseUrl: OPENAI_BASE_URL,
                    apiKey: `\${${API_KEY_ENV}}`,
                    provider: 'generic-chat-completion-api',
                    maxOutputTokens: 16384,
                  },
                ],
              },
              null,
              2
            ),
          },
        ],
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Use /model no Droid: o modelo aparece em Custom Models.'
            : 'Use /model in Droid: the model appears under Custom Models.',
        blocks: [verifyBlock(API_KEY_ENV)],
      },
    ],
    aiPrompt: aiPrompt(lang, 'Factory Droid', model, [
      lang === 'pt'
        ? 'Atualize ~/.factory/settings.json com customModels.'
        : 'Update ~/.factory/settings.json with customModels.',
      lang === 'pt'
        ? `Use provider generic-chat-completion-api, baseUrl ${OPENAI_BASE_URL}, apiKey \${${API_KEY_ENV}} e model ${id}.`
        : `Use provider generic-chat-completion-api, baseUrl ${OPENAI_BASE_URL}, apiKey \${${API_KEY_ENV}} and model ${id}.`,
    ]),
  }
}

function qwenCodeGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  const name = modelName(model)
  return {
    id: 'qwen-code',
    name: 'Qwen Code',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'CLI Qwen Code com endpoint OpenAI-compatible.'
        : 'Qwen Code CLI with an OpenAI-compatible endpoint.',
    steps: [
      keyStep(lang),
      {
        title:
          lang === 'pt'
            ? 'Registre o provider em modelProviders'
            : 'Register the provider in modelProviders',
        description:
          lang === 'pt'
            ? 'Edite ~/.qwen/settings.json. A base URL deve ser a raiz /v1.'
            : 'Edit ~/.qwen/settings.json. The base URL must be the /v1 root.',
        blocks: [
          {
            label: '~/.qwen/settings.json',
            code: JSON.stringify(
              {
                modelProviders: {
                  openai: [
                    {
                      id,
                      name,
                      baseUrl: OPENAI_BASE_URL,
                      envKey: API_KEY_ENV,
                    },
                  ],
                },
                security: { auth: { selectedType: 'openai' } },
                model: { name: id },
              },
              null,
              2
            ),
          },
        ],
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Use /model e /doctor no Qwen Code.'
            : 'Use /model and /doctor in Qwen Code.',
        blocks: [{ label: 'Terminal', code: `qwen --model ${id}` }],
      },
    ],
    aiPrompt: aiPrompt(lang, 'Qwen Code', model, [
      lang === 'pt'
        ? 'Atualize ~/.qwen/settings.json com modelProviders.openai.'
        : 'Update ~/.qwen/settings.json with modelProviders.openai.',
      lang === 'pt'
        ? `Use baseUrl ${OPENAI_BASE_URL}, envKey ${API_KEY_ENV} e id ${id}.`
        : `Use baseUrl ${OPENAI_BASE_URL}, envKey ${API_KEY_ENV} and id ${id}.`,
    ]),
  }
}

function crushGuide(lang: ConnectLanguage, model: ConnectModel): ConnectGuide {
  const id = modelId(model)
  const name = modelName(model)
  return {
    id: 'crush',
    name: 'Crush',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente Charm com provider customizado.'
        : 'Charm agent with a custom provider.',
    steps: [
      keyStep(lang),
      {
        title:
          lang === 'pt'
            ? 'Registre o provider no crushrc'
            : 'Register the provider in crushrc',
        description:
          lang === 'pt'
            ? 'Edite ~/.config/crush/crushrc (o crush.json legado também funciona).'
            : 'Edit ~/.config/crush/crushrc (the legacy crush.json also works).',
        blocks: [
          {
            label: '~/.config/crush/crushrc',
            code: [
              'provider add infinitehub \\',
              '  --type completions \\',
              `  --base-url "${OPENAI_BASE_URL}" \\`,
              `  --api-key "\${${API_KEY_ENV}:?set ${API_KEY_ENV}}"`,
              '',
              `model add infinitehub/${id} \\`,
              `  --name "${name}" \\`,
              '  --context-window 128000 \\',
              '  --default-max-tokens 8192',
              '',
              `model large infinitehub/${id}`,
            ].join('\n'),
          },
        ],
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Liste os modelos do provider configurado.'
            : 'List the models of the configured provider.',
        blocks: [{ label: 'Terminal', code: 'crush models' }],
      },
    ],
    aiPrompt: aiPrompt(lang, 'Crush', model, [
      lang === 'pt'
        ? 'Atualize ~/.config/crush/crushrc com um provider infinitehub do tipo completions.'
        : 'Update ~/.config/crush/crushrc with an infinitehub provider of type completions.',
      lang === 'pt'
        ? `Use base-url ${OPENAI_BASE_URL}, a chave via ${API_KEY_ENV} e o modelo infinitehub/${id}.`
        : `Use base-url ${OPENAI_BASE_URL}, the key via ${API_KEY_ENV} and model infinitehub/${id}.`,
    ]),
  }
}

function mistralVibeGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'mistral-vibe',
    name: 'Mistral Vibe',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'CLI Mistral Vibe com provider genérico OpenAI.'
        : 'Mistral Vibe CLI with a generic OpenAI provider.',
    steps: [
      keyStep(lang),
      {
        title:
          lang === 'pt'
            ? 'Registre provider e modelo no config.toml'
            : 'Register provider and model in config.toml',
        description:
          lang === 'pt'
            ? 'Edite ~/.vibe/config.toml. A chave vem da variável nomeada em api_key_env_var.'
            : 'Edit ~/.vibe/config.toml. The key comes from the variable named in api_key_env_var.',
        blocks: [
          {
            label: '~/.vibe/config.toml',
            code: [
              '[[providers]]',
              'name = "infinitehub"',
              `api_base = "${OPENAI_BASE_URL}"`,
              `api_key_env_var = "${API_KEY_ENV}"`,
              '',
              '[[models]]',
              `name = "${id}"`,
              'provider = "infinitehub"',
              'alias = "infinitehub-model"',
              'max_context_length = 128000',
              '',
              'active_model = "infinitehub-model"',
              'enable_model_catalog = false',
            ].join('\n'),
          },
        ],
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Use /config e /model na TUI, ou rode em modo headless.'
            : 'Use /config and /model in the TUI, or run headless.',
        blocks: [{ label: 'Terminal', code: 'vibe -p "ping"' }],
      },
    ],
    aiPrompt: aiPrompt(lang, 'Mistral Vibe', model, [
      lang === 'pt'
        ? 'Atualize ~/.vibe/config.toml com um provider infinitehub.'
        : 'Update ~/.vibe/config.toml with an infinitehub provider.',
      lang === 'pt'
        ? `Use api_base ${OPENAI_BASE_URL}, api_key_env_var ${API_KEY_ENV} e o modelo ${id}.`
        : `Use api_base ${OPENAI_BASE_URL}, api_key_env_var ${API_KEY_ENV} and model ${id}.`,
    ]),
  }
}

function deepSeekHarnessGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'deepseek-harness',
    name: 'DeepSeek Harness',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Harness DeepSeek com provider OpenAI-compatible.'
        : 'DeepSeek harness with an OpenAI-compatible provider.',
    steps: [
      keyStep(lang),
      {
        title:
          lang === 'pt'
            ? 'Registre o provider no cordis.patch.yml'
            : 'Register the provider in cordis.patch.yml',
        description:
          lang === 'pt'
            ? 'Edite ~/.dsh/profiles/web/cordis.patch.yml (ou o profile em uso).'
            : 'Edit ~/.dsh/profiles/web/cordis.patch.yml (or the profile in use).',
        blocks: [
          {
            label: '~/.dsh/profiles/web/cordis.patch.yml',
            code: [
              '- id: llm-pi-ai',
              '  config:',
              '    providers:',
              '      infinitehub:',
              `        apiKeyEnv: ${API_KEY_ENV}`,
              '        api: openai-completions',
              `        baseURL: ${OPENAI_BASE_URL}`,
              '        compat:',
              '          maxTokensField: max_tokens',
              '        models:',
              `          - id: ${id}`,
            ].join('\n'),
          },
        ],
        note:
          lang === 'pt'
            ? 'O override substitui a entry config inteira; preserve os outros providers ao editar.'
            : 'The override replaces the whole config entry; preserve the other providers when editing.',
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Settings → Models → Fetch available models, ou envie uma mensagem.'
            : 'Settings → Models → Fetch available models, or send a message.',
        blocks: [verifyBlock(API_KEY_ENV)],
      },
    ],
    aiPrompt: aiPrompt(lang, 'DeepSeek Harness', model, [
      lang === 'pt'
        ? 'Atualize o cordis.patch.yml do profile com um provider infinitehub.'
        : 'Update the profile cordis.patch.yml with an infinitehub provider.',
      lang === 'pt'
        ? `Use api openai-completions, baseURL ${OPENAI_BASE_URL}, apiKeyEnv ${API_KEY_ENV} e o modelo ${id}.`
        : `Use api openai-completions, baseURL ${OPENAI_BASE_URL}, apiKeyEnv ${API_KEY_ENV} and model ${id}.`,
    ]),
  }
}

function kimiCodeGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'kimi-code',
    name: 'Kimi Code',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'CLI Kimi Code com provider OpenAI-compatible.'
        : 'Kimi Code CLI with an OpenAI-compatible provider.',
    steps: [
      keyStep(lang),
      {
        title:
          lang === 'pt'
            ? 'Registre provider e modelo no config.toml'
            : 'Register provider and model in config.toml',
        description:
          lang === 'pt'
            ? 'Edite ~/.kimi-code/config.toml. A chave vem de api_key_env.'
            : 'Edit ~/.kimi-code/config.toml. The key comes from api_key_env.',
        blocks: [
          {
            label: '~/.kimi-code/config.toml',
            code: [
              '[providers.infinitehub]',
              'type = "openai"',
              `base_url = "${OPENAI_BASE_URL}"`,
              `api_key_env = "${API_KEY_ENV}"`,
              '',
              '[models."infinitehub-model"]',
              'provider = "infinitehub"',
              `model = "${id}"`,
              'max_context_size = 128000',
              '',
              'default_model = "infinitehub-model"',
            ].join('\n'),
          },
        ],
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Valide a configuração e liste os providers.'
            : 'Validate the configuration and list the providers.',
        blocks: [
          {
            label: 'Terminal',
            code: [
              'kimi doctor',
              'kimi provider list',
              'kimi -p "ping" -m infinitehub-model',
            ].join('\n'),
          },
        ],
      },
    ],
    aiPrompt: aiPrompt(lang, 'Kimi Code', model, [
      lang === 'pt'
        ? 'Atualize ~/.kimi-code/config.toml com um provider infinitehub do tipo openai.'
        : 'Update ~/.kimi-code/config.toml with an infinitehub provider of type openai.',
      lang === 'pt'
        ? `Use base_url ${OPENAI_BASE_URL}, api_key_env ${API_KEY_ENV} e o modelo ${id}.`
        : `Use base_url ${OPENAI_BASE_URL}, api_key_env ${API_KEY_ENV} and model ${id}.`,
    ]),
  }
}

function grokBuildGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'grok-build',
    name: 'Grok Build',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente Grok Build com provider customizado.'
        : 'Grok Build agent with a custom provider.',
    steps: [
      keyStep(lang),
      {
        title:
          lang === 'pt'
            ? 'Registre o modelo no config.toml'
            : 'Register the model in config.toml',
        description:
          lang === 'pt'
            ? 'Edite ~/.grok/config.toml na seção [model.<nome>].'
            : 'Edit ~/.grok/config.toml under [model.<name>].',
        blocks: [
          {
            label: '~/.grok/config.toml',
            code: [
              '[model.infinitehub-model]',
              `model = "${id}"`,
              `base_url = "${OPENAI_BASE_URL}"`,
              'name = "InfiniteHub"',
              `env_key = "${API_KEY_ENV}"`,
              'api_backend = "chat_completions"',
              'context_window = 128000',
            ].join('\n'),
          },
        ],
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Liste os modelos e envie um teste curto.'
            : 'List the models and send a short test.',
        blocks: [
          {
            label: 'Terminal',
            code: ['grok models', 'grok -p "ping" -m infinitehub-model'].join(
              '\n'
            ),
          },
        ],
      },
    ],
    aiPrompt: aiPrompt(lang, 'Grok Build', model, [
      lang === 'pt'
        ? 'Atualize ~/.grok/config.toml com um modelo infinitehub-model.'
        : 'Update ~/.grok/config.toml with an infinitehub-model entry.',
      lang === 'pt'
        ? `Use model ${id}, base_url ${OPENAI_BASE_URL}, env_key ${API_KEY_ENV} e api_backend chat_completions.`
        : `Use model ${id}, base_url ${OPENAI_BASE_URL}, env_key ${API_KEY_ENV} and api_backend chat_completions.`,
    ]),
  }
}

function zcodeGuide(lang: ConnectLanguage, model: ConnectModel): ConnectGuide {
  const id = modelId(model)
  return {
    id: 'zcode',
    name: 'ZCode',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente com provedor customizado (Chat Completions).'
        : 'Agent with a custom provider (Chat Completions).',
    steps: [
      {
        title:
          lang === 'pt'
            ? 'Crie um provedor customizado'
            : 'Create a custom provider',
        description:
          lang === 'pt'
            ? 'Abra Model settings → Add provider → Create custom provider.'
            : 'Open Model settings → Add provider → Create custom provider.',
        blocks: [
          {
            label: lang === 'pt' ? 'Campos do provedor' : 'Provider fields',
            code: [
              'Provider name: InfiniteHub',
              `Base URL: ${OPENAI_BASE_URL}`,
              'API format: Chat Completions',
              `API Key: ${keyPlaceholder(lang)}`,
              `Model ID: ${id}`,
            ].join('\n'),
          },
        ],
      },
      {
        title:
          lang === 'pt'
            ? 'Adicione o modelo e teste'
            : 'Add the model and test',
        description:
          lang === 'pt'
            ? 'Em Add model informe o ID; ative o switch e clique em Test model.'
            : 'In Add model enter the ID; turn on the switch and click Test model.',
        blocks: [
          {
            label: lang === 'pt' ? 'Modelo' : 'Model',
            code: [
              `Model ID: ${id}`,
              'Context window: 1000000',
              'Max output tokens: 131072',
              'Input types: Text (+ Image se o modelo suportar)',
            ].join('\n'),
          },
        ],
        note:
          lang === 'pt'
            ? 'Ative Image em Edit model settings → Input types apenas se o modelo aceitar imagens. A configuração local fica em ~/.zcode/v2/provider_config.json.'
            : 'Enable Image in Edit model settings → Input types only if the model accepts images. The local configuration lives in ~/.zcode/v2/provider_config.json.',
      },
      verifyStep(lang),
    ],
    aiPrompt: aiPrompt(lang, 'ZCode', model, [
      lang === 'pt'
        ? 'Me guie pelo Model settings → Add provider → Create custom provider do ZCode.'
        : 'Guide me through ZCode Model settings → Add provider → Create custom provider.',
      lang === 'pt'
        ? `Use Base URL ${OPENAI_BASE_URL}, API format Chat Completions, o Model ID ${id} e a chave no campo próprio.`
        : `Use Base URL ${OPENAI_BASE_URL}, API format Chat Completions, Model ID ${id} and the key in its own field.`,
      lang === 'pt'
        ? 'Depois use Test model e ative Image apenas se o modelo suportar imagens.'
        : 'Then use Test model and enable Image only if the model supports images.',
    ]),
  }
}

function minimaxCodeGuide(
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  const id = modelId(model)
  const name = modelName(model)
  return {
    id: 'minimax-code',
    name: 'MiniMax Code',
    category: 'agents',
    summary:
      lang === 'pt'
        ? 'Agente de código da MiniMax (desktop + CLI mcode).'
        : 'MiniMax coding agent (desktop + mcode CLI).',
    steps: [
      {
        title:
          lang === 'pt' ? 'Defina a chave do provider' : 'Set the provider key',
        description:
          lang === 'pt'
            ? 'O CLI lê MCODE_PROVIDER_API_KEY (ou a variável indicada em --api-key-env).'
            : 'The CLI reads MCODE_PROVIDER_API_KEY (or the variable given in --api-key-env).',
        blocks: [
          {
            label: lang === 'pt' ? 'Ambiente Shell' : 'Shell environment',
            code: `export MCODE_PROVIDER_API_KEY="${keyPlaceholder(lang)}"`,
          },
        ],
      },
      {
        title:
          lang === 'pt'
            ? 'Registre o provider com o mcode'
            : 'Register the provider with mcode',
        description:
          lang === 'pt'
            ? 'O provider add grava em ~/.minimax/config.yaml e mantém a chave fora do arquivo.'
            : 'provider add writes to ~/.minimax/config.yaml and keeps the key out of the file.',
        blocks: [
          {
            label: 'Terminal',
            code: [
              'mcode provider add \\',
              '  --name "InfiniteHub" \\',
              `  --base-url "${OPENAI_BASE_URL}" \\`,
              '  --api-format openai-completions \\',
              `  --model "${id}" \\`,
              '  --use',
            ].join('\n'),
          },
        ],
        note:
          lang === 'pt'
            ? `No desktop, o mesmo provider pode ser cadastrado em Settings → Usage & model → Add model → Others (${name}).`
            : `On desktop, the same provider can be added in Settings → Usage & model → Add model → Others (${name}).`,
      },
      {
        title: lang === 'pt' ? 'Verifique a conexão' : 'Verify the connection',
        description:
          lang === 'pt'
            ? 'Teste o provider com uma requisição real.'
            : 'Test the provider with a real request.',
        blocks: [
          {
            label: 'Terminal',
            code: [
              'mcode provider list --json',
              `mcode provider test infinitehub --model ${id}`,
            ].join('\n'),
          },
        ],
      },
    ],
    aiPrompt: aiPrompt(lang, 'MiniMax Code', model, [
      lang === 'pt'
        ? `Use mcode provider add com --base-url ${OPENAI_BASE_URL}, --api-format openai-completions e --model ${id}.`
        : `Use mcode provider add with --base-url ${OPENAI_BASE_URL}, --api-format openai-completions and --model ${id}.`,
      lang === 'pt'
        ? 'Mantenha a chave em MCODE_PROVIDER_API_KEY (ou --api-key-env) e fora do config.yaml.'
        : 'Keep the key in MCODE_PROVIDER_API_KEY (or --api-key-env) and out of config.yaml.',
    ]),
  }
}

const GUIDE_BUILDERS: Record<
  ConnectToolId,
  (lang: ConnectLanguage, model: ConnectModel) => ConnectGuide
> = {
  opencode: openCodeGuide,
  'cline-roo': clineRooGuide,
  aider: aiderGuide,
  continue: continueGuide,
  'claude-code': claudeCodeGuide,
  codex: codexGuide,
  hermes: hermesGuide,
  cursor: cursorGuide,
  'copilot-cli': copilotCliGuide,
  warp: warpGuide,
  openhands: openHandsGuide,
  goose: gooseGuide,
  pi: piGuide,
  'kilo-code': kiloCodeGuide,
  zed: zedGuide,
  amp: ampGuide,
  'factory-droid': factoryDroidGuide,
  'qwen-code': qwenCodeGuide,
  crush: crushGuide,
  'mistral-vibe': mistralVibeGuide,
  'deepseek-harness': deepSeekHarnessGuide,
  'kimi-code': kimiCodeGuide,
  'grok-build': grokBuildGuide,
  zcode: zcodeGuide,
  'minimax-code': minimaxCodeGuide,
  'api-sdk': apiSdkGuide,
  bundle: bundleGuide,
}

export function buildConnectGuide(
  toolId: ConnectToolId,
  lang: ConnectLanguage,
  model: ConnectModel
): ConnectGuide {
  return GUIDE_BUILDERS[toolId](lang, model)
}
