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
import type { ConnectLanguage } from './types'

export function resolveConnectLanguage(
  language: string | null | undefined
): ConnectLanguage {
  return language?.toLowerCase().startsWith('pt') ? 'pt' : 'en'
}

export const CONNECT_UI_COPY = {
  pt: {
    eyebrow: 'kit de conexão',
    title: 'Conecte seu agente',
    subtitle:
      'O endpoint, o provedor e o ID do modelo que um harness precisa: selecione um alvo, escolha um modelo e copie o bloco.',
    apiDocs: 'Documentação da API',
    modelsAvailable: '{{count}} modelos selecionados no painel',
    model: 'Modelo',
    comparePrices: 'comparar preços',
    selectedModel: 'ID selecionado',
    createKey: 'Criar uma chave',
    keyLabel: 'Chave da API',
    keyPlaceholder: '<sua chave>',
    keyHint:
      'A chave fica apenas na memória desta página. Ela não é salva e não entra nos blocos copiáveis.',
    verify: 'Verificar conexão',
    verifying: 'Verificando...',
    verifyIdle: 'aguardando uma solicitação',
    verifySuccess: 'conexão autenticada',
    verifyError: 'não foi possível autenticar',
    verifyModels: '{{count}} modelos retornados',
    verifyMissingKey: 'Informe uma chave para verificar.',
    copy: 'Copiar',
    copied: 'Copiado',
    aiPromptTitle: 'Prompt para uma IA configurar',
    aiPromptDescription:
      'Copie e envie para uma IA. O prompt usa <SUA_CHAVE>; não cole sua chave real no chat.',
    steps: 'Passo a passo',
    sidebar: {
      verification: 'Verificação de conexão',
      troubleshooting: 'Solucionar problemas de erros',
      limits: 'Limites e faturamento',
      keys: 'Chaves de API',
      rateLimits: 'Limites de taxa',
      balance: 'Saldo de crédito',
      endpoints: 'Pontos de extremidade',
      baseUrl: 'URL base do OpenAI',
      provider: 'Provedor',
      authHeader: 'Cabeçalho de autenticação',
      modelsEndpoint: 'Modelos de lista',
      catalog: 'Catálogo',
      gatewayModels: 'Gateway-servível',
      boardModels: 'Modelos do painel',
      protocol: 'Protocolo',
      streaming: 'Streaming',
      docs: 'Documentação',
      quickstart: 'Início rápido',
      authentication: 'Autenticação',
      errors: 'Erros',
      help: 'Precisa de ajuda?',
      helpText:
        'Os guias cobrem clientes compatíveis com OpenAI. Para qualquer outro cliente, use o pacote de conexão ou peça suporte.',
      support: 'Suporte',
      pricing: 'Catálogo de modelos',
    },
    carousel: {
      eyebrow: 'integrações',
      title: 'Use sua ferramenta de programação favorita.',
      link: 'Navegue pelos guias de configuração',
      previous: 'Integrações anteriores',
      next: 'Próximas integrações',
      open: 'Abrir guia de {{name}}',
    },
    emptyModels: 'Nenhum modelo disponível no catálogo.',
    emptyBoardModels: 'Nenhum modelo selecionado em Modelos do painel.',
    unsafeUrl: 'URL de API não permitida.',
  },
  en: {
    eyebrow: 'connection kit',
    title: 'Connect your agent',
    subtitle:
      'The endpoint, provider and model ID a harness needs: pick a target, choose a model and copy the block.',
    apiDocs: 'API documentation',
    modelsAvailable: '{{count}} models selected in the dashboard',
    model: 'Model',
    comparePrices: 'compare prices',
    selectedModel: 'Selected ID',
    createKey: 'Create a key',
    keyLabel: 'API key',
    keyPlaceholder: '<your key>',
    keyHint:
      'The key stays in this page memory only. It is never saved and never included in copyable blocks.',
    verify: 'Verify connection',
    verifying: 'Verifying...',
    verifyIdle: 'waiting for a request',
    verifySuccess: 'authenticated connection',
    verifyError: 'could not authenticate',
    verifyModels: '{{count}} models returned',
    verifyMissingKey: 'Enter a key to verify.',
    copy: 'Copy',
    copied: 'Copied',
    aiPromptTitle: 'Prompt for an AI to configure',
    aiPromptDescription:
      'Copy and send it to an AI. The prompt uses <YOUR_KEY>; never paste your real key into the chat.',
    steps: 'Step by step',
    sidebar: {
      verification: 'Connection verification',
      troubleshooting: 'Troubleshoot errors',
      limits: 'Limits and billing',
      keys: 'API keys',
      rateLimits: 'Rate limits',
      balance: 'Credit balance',
      endpoints: 'Endpoints',
      baseUrl: 'OpenAI base URL',
      provider: 'Provider',
      authHeader: 'Authentication header',
      modelsEndpoint: 'List models',
      catalog: 'Catalog',
      gatewayModels: 'Gateway-served',
      boardModels: 'Dashboard models',
      protocol: 'Protocol',
      streaming: 'Streaming',
      docs: 'Documentation',
      quickstart: 'Quickstart',
      authentication: 'Authentication',
      errors: 'Errors',
      help: 'Need help?',
      helpText:
        'The guides cover OpenAI-compatible clients. For any other client, use the connection bundle or contact support.',
      support: 'Support',
      pricing: 'Model catalog',
    },
    carousel: {
      eyebrow: 'integrations',
      title: 'Use your favorite coding tool.',
      link: 'Browse the configuration guides',
      previous: 'Previous integrations',
      next: 'Next integrations',
      open: 'Open {{name}} guide',
    },
    emptyModels: 'No models available in the catalog.',
    emptyBoardModels: 'No model selected in Dashboard models.',
    unsafeUrl: 'API URL is not allowed.',
  },
} as const
