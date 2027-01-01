# Política de Privacidade — InfiniteHub

**Vigência:** 29 de dezembro de 2026 · **Versão:** 2026-12-29

Esta Política de Privacidade descreve como a **InfiniteHub**, operadora da plataforma https://infinitehub.io ("InfiniteHub", "nós"), coleta, usa, compartilha e protege dados pessoais, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD).

## 1. Controlador e encarregado

1.1. A InfiniteHub é controladora dos dados pessoais tratados no painel, no cadastro e na operação da plataforma, que roda em **infraestrutura própria** da InfiniteHub (servidores, gateway, painel e banco de dados). O Cliente é controlador dos dados pessoais presentes no Conteúdo do Cliente que submete aos serviços, e a InfiniteHub atua como operadora nesse tratamento.

1.2. Encarregado pelo tratamento de dados (DPO): contato em **lgpd@infinitehub.io**. Dúvidas gerais: **suporte@infinitehub.io**.

## 2. Dados que coletamos

| Categoria | Exemplos | Finalidade | Base legal (LGPD) |
| --- | --- | --- | --- |
| Cadastro e conta | nome de usuário, e-mail, senha (armazenada com hash), grupo, idioma, fuso horário | criar e manter a conta, autenticar, comunicar | execução de contrato (art. 7º, V); legítimo interesse (art. 7º, IX) |
| Pagamentos e saldo | identificador de cliente na Stripe, eventos de pagamento, valor, moeda, saldo e histórico de créditos | processar pagamentos, creditar saldo, emitir registros contábeis | execução de contrato; obrigação legal (art. 7º, II) |
| Uso da API | modelo, quantidade de tokens, horário, status, canal, identificador da requisição, tempo de resposta, endereço IP | cobrança, qualidade, capacidade, segurança e antifraude | execução de contrato; legítimo interesse |
| Conteúdo das requisições | prompts, parâmetros e Saídas | processar a requisição na infraestrutura própria da InfiniteHub e entregar a resposta; quando o modelo escolhido for fornecido por terceiros, encaminhar de forma anonimizada ao provedor desse modelo. **Não é armazenado (retenção zero)** | execução de contrato |
| Registros e segurança | logs de acesso, eventos de auditoria, aceite de termos (versão, data e hora, IP), tentativas de autenticação | segurança, auditoria, cumprimento de obrigação legal e defesa em processo | legítimo interesse; obrigação legal |
| Dispositivo e navegação | endereço IP, navegador, sistema operacional, páginas acessadas, cookies de sessão | operar o painel, diagnosticar erros, prevenir fraude | legítimo interesse; execução de contrato |
| Comunicações | mensagens de suporte, e-mails transacionais, avisos de alteração de termos | atendimento, suporte e comunicação obrigatória | execução de contrato; legítimo interesse |

O endereço IP e o identificador da conta são usados apenas internamente (segurança, antifraude e cobrança) e **não são enviados aos provedores de modelos**: as solicitações são anonimizadas antes do encaminhamento.

Não coletamos intencionalmente dados pessoais sensíveis (origem racial, convicção religiosa, dado referente à saúde, orientação sexual, dado genético ou biométrico). O Cliente não deve submeter esse tipo de dado sem base legal e sem acordo específico.

## 3. Como usamos os dados

Usamos os dados para: (a) criar, autenticar e manter a conta; (b) processar requisições na infraestrutura própria da InfiniteHub e, quando o modelo escolhido for fornecido por terceiros, encaminhá-las de forma anonimizada ao provedor desse modelo; (c) calcular consumo, debitar créditos e processar pagamentos; (d) operar, monitorar, medir e melhorar a plataforma; (e) prevenir fraude, abuso e incidentes de segurança, e investigar violações da AUP; (f) enviar comunicações transacionais e avisos sobre alterações de termos ou preços; (g) atender solicitações de titulares e autoridades; e (h) exercer direitos em processos administrativos ou judiciais.

**Não usamos o Conteúdo do Cliente, as Entradas ou as Saídas para treinar, ajustar ou desenvolver modelos de aprendizado de máquina ou inteligência artificial próprios.**

**Todas as solicitações são anonimizadas antes do encaminhamento aos provedores de modelos: não é enviado identificador da conta, endereço IP nem qualquer dado que permita vinculá-las ao Cliente. Adotamos política de retenção zero: não armazenamos o conteúdo das solicitações nem das respostas.**

## 4. Compartilhamento

Compartilhamos dados apenas com quem é necessário para operar a plataforma, nas seguintes hipóteses:

| Destinatário | Dados compartilhados | Finalidade |
| --- | --- | --- |
| Infraestrutura própria da InfiniteHub (servidores do gateway, painel e banco de dados) | dados necessários à operação da plataforma | operar a plataforma, processar as requisições, entregar as respostas e manter os registros de cobrança e auditoria |
| Provedores de modelos de IA (por exemplo, OpenAI, Anthropic, Google, entre outros disponíveis no painel), quando o modelo escolhido é fornecido por terceiros | conteúdo necessário à inferência, **anonimizado** (sem identificador da conta e sem endereço IP), e metadados técnicos da chamada | processar a requisição do modelo solicitado, segundo as políticas do provedor |
| Stripe | nome, e-mail, dados de pagamento e identificador da transação | processar pagamentos e prevenir fraude |
| Provedores de infraestrutura e rede (por exemplo, Cloudflare) | endereço IP, cabeçalhos de requisição e dados de navegação | entrega, segurança, mitigação de ataques e CDN |
| Provedores de autenticação social (por exemplo, Google) | identificador e e-mail da conta, quando o login social é usado | autenticar o usuário |
| Autoridades públicas e judiciárias | dados exigidos por lei, ordem judicial ou autoridade competente | cumprimento de obrigação legal e defesa de direitos |
| Assessorias e prestadores de serviços | dados estritamente necessários, sob dever de confidencialidade | contabilidade, auditoria, suporte e advocacia |

Não vendemos dados pessoais. O Cliente é responsável por verificar as políticas de dados dos provedores dos modelos que escolher.

## 5. Transferência internacional

A plataforma, os provedores de modelos e os meios de pagamento podem operar fora do Brasil, o que implica transferência internacional de dados. Essas transferências são realizadas com garantias contratuais adequadas (cláusulas-padrão, termos de processamento de dados dos fornecedores) e com medidas de segurança técnicas e administrativas.

## 6. Retenção

Mantemos os dados pelo tempo necessário para as finalidades descritas: (a) dados de cadastro e conta: enquanto a conta existir e por até 6 meses após o encerramento, salvo obrigação legal; (b) registros de uso e cobrança: pelo prazo necessário para fins contábeis, fiscais e de defesa, em regra 5 anos; (c) logs de segurança e auditoria: em regra 6 meses, podendo ser estendido em caso de incidente ou investigação; (d) registros de aceite de termos: enquanto a conta existir, para comprovação; (e) conteúdo das requisições e das respostas: **retenção zero** — não é armazenado pela InfiniteHub; existe apenas durante o processamento, pelo tempo necessário para entregar a resposta. Quando o modelo escolhido é fornecido por terceiros, o conteúdo anonimizado é encaminhado ao provedor, que aplica sua própria política de retenção.

## 7. Segurança

Adotamos medidas técnicas e administrativas razoáveis para proteger os dados: criptografia em trânsito (HTTPS/TLS), senhas armazenadas com hash, controle de acesso por perfil, registro de auditoria, limitação de taxa, cabeçalhos de segurança, backups e segregação de ambientes. Nenhum sistema é totalmente imune a incidentes; em caso de incidente relevante, comunicaremos os titulares e a autoridade competente conforme a lei.

## 8. Cookies e tecnologias

Usamos cookies e tecnologias semelhantes estritamente necessários para autenticação, sessão, preferências de idioma e segurança. Não usamos cookies de publicidade comportamental de terceiros. O navegador pode bloquear ou apagar cookies, mas isso pode impedir o login e o uso do painel.

## 9. Menores

A plataforma é destinada a maiores de 18 anos e a uso comercial e profissional. Não coletamos intencionalmente dados de crianças ou adolescentes. Se identificarmos coleta indevida, adotaremos providências para exclusão e comunicaremos os responsáveis.

## 10. Direitos do titular

Nos termos do art. 18 da LGPD, o titular pode solicitar, a qualquer momento e gratuitamente: confirmação da existência de tratamento; acesso aos dados; correção de dados incompletos, inexatos ou desatualizados; anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade; portabilidade; informação sobre compartilhamentos; revogação do consentimento, quando aplicável; e eliminação dos dados tratados com base em consentimento. Solicitações devem ser enviadas para **lgpd@infinitehub.io** e são respondidas em prazo razoável, em regra até 15 dias, podendo ser solicitado documento comprobatório de identidade. O titular também pode apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD).

## 11. Alterações

Esta Política pode ser atualizada para refletir mudanças legais, técnicas ou operacionais. Alterações materiais serão comunicadas por e-mail ou aviso no painel, com nova data de vigência. A continuidade do uso após a vigência implica ciência da nova versão.

## 12. Contato

Encarregado (DPO): **lgpd@infinitehub.io** · Suporte geral: **suporte@infinitehub.io** · Canal oficial: https://infinitehub.io
