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

// Default About content shipped in the deployment. The administrator can
// override it from System Settings; when the built-in Portuguese content is
// active, English/Portuguese visitors receive the matching translation.
const DEFAULT_ABOUT_PT = `# Sobre a InfiniteHub

A **InfiniteHub** é uma API unificada que conecta sua aplicação aos melhores modelos de IA do mercado em um único endpoint compatível com OpenAI: **api.infinitehub.io/v1**. Somos especialistas na hospedagem e entrega de modelos abliterated (sem censura ou recusas), garantindo máxima liberdade, privacidade e controle para seus projetos.

## O que a gente entrega

- **Um endpoint para tudo** — GLM, Claude, GPT, Gemini, MiMo e modelos abliterated com a mesma API
- **Infraestrutura redundante** — servidores próprios em redundância: se um nó falha, outro assume e o modelo continua disponível
- **Privacidade por padrão** — solicitações anonimizadas antes do encaminhamento e retenção zero de dados
- **Cobrança transparente** — preço por 1M de tokens detalhado em cada request, leitura de cache a 10%

## Como começar

1. Crie sua conta e um token no painel
2. Aponte seu cliente para \`https://api.infinitehub.io/v1\`
3. Use sua chave \`sk-...\` no header \`Authorization: Bearer\`

## Modelos abliterated

Servimos modelos com refusals removidos (GLM, DeepSeek, Qwen4 e Kimi) direto da nossa infraestrutura dedicada — para pesquisa, red teaming e casos de uso sem censura.

## Contato

- **Suporte:** suporte@infinitehub.io
- **Comercial:** comercial@infinitehub.io`

const DEFAULT_ABOUT_EN = `# About InfiniteHub

**InfiniteHub** is a unified API that connects your application to the best AI models on the market through a single OpenAI-compatible endpoint: **api.infinitehub.io/v1**. We specialize in hosting and delivering abliterated models (without censorship or refusals), ensuring maximum freedom, privacy, and control for your projects.

## What we deliver

- **One endpoint for everything** — GLM, Claude, GPT, Gemini, MiMo, and abliterated models through the same API
- **Redundant infrastructure** — our own servers in redundancy: if a node fails, another takes over and the model stays available
- **Privacy by default** — requests anonymized before forwarding and zero data retention
- **Transparent billing** — price per 1M tokens detailed on every request, cache reads at 10%

## Getting started

1. Create your account and a token in the dashboard
2. Point your client to \`https://api.infinitehub.io/v1\`
3. Use your \`sk-...\` key in the \`Authorization: Bearer\` header

## Abliterated models

We serve models with refusals removed (GLM, DeepSeek, Qwen4 and Kimi) directly from our dedicated infrastructure — for research, red teaming, and uncensored use cases.

## Contact

- **Support:** suporte@infinitehub.io
- **Sales:** comercial@infinitehub.io`

function normalize(value: string): string {
  return value.replace(/\r\n/g, '\n').trim()
}

function isPortuguese(language?: string | null): boolean {
  const normalized = (language ?? '').toLowerCase()
  return (
    normalized === 'pt' ||
    normalized === 'ptbr' ||
    normalized === 'pt-br' ||
    normalized.startsWith('pt-')
  )
}

export function resolveAboutContent(
  content: string,
  language?: string | null
): string {
  const normalized = normalize(content)
  if (!normalized) return ''
  if (normalized !== normalize(DEFAULT_ABOUT_PT)) return content
  return isPortuguese(language) ? DEFAULT_ABOUT_PT : DEFAULT_ABOUT_EN
}
