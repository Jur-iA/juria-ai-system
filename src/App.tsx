import { BrainCircuit, Check, Copy, Lightbulb, RotateCcw, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'

type VideoPromptFields = {
  videoIdea: string
  visualStyle: string
  cameraMovement: string
  mood: string
  keyElements: string
  reference: string
  aspectRatio: string
  duration: string
}

type TabKey = 'prompt' | 'ideas'

const DEFAULT_VIDEO_VALUES: VideoPromptFields = {
  videoIdea: 'Explique com clareza o tema central que precisa ganhar vida.',
  visualStyle:
    'estética cinematográfica com iluminação dramática, cores vibrantes e contraste equilibrado',
  cameraMovement:
    'movimentos de câmera suaves e controlados, alternando planos abertos e closes imersivos',
  mood: 'clima envolvente que mistura admiração, energia futurista e um toque poético',
  keyElements:
    'efeitos de partículas, jogo de luzes e elementos dinâmicos que reforcem o conceito principal',
  reference: '',
  aspectRatio: '16:9',
  duration: '12 segundos',
}

type VideoPromptKey = keyof VideoPromptFields

type VideoKeywordMap = {
  field: VideoPromptKey
  tokens: string[]
  polish?: boolean
}

const VIDEO_KEYWORDS: VideoKeywordMap[] = [
  { field: 'videoIdea', tokens: ['ideia', 'idea', 'tema', 'conceito', 'cena'], polish: true },
  { field: 'visualStyle', tokens: ['estilo', 'visual', 'look'], polish: true },
  { field: 'cameraMovement', tokens: ['camera', 'movimento', 'movimentos'], polish: true },
  { field: 'mood', tokens: ['clima', 'ritmo', 'mood', 'sensacao', 'sensação'], polish: true },
  { field: 'keyElements', tokens: ['elementos', 'detalhes', 'itens'], polish: true },
  { field: 'reference', tokens: ['referencias', 'referências', 'inspiracoes', 'inspirações'], polish: true },
  { field: 'duration', tokens: ['duracao', 'duração', 'tempo'] },
  { field: 'aspectRatio', tokens: ['formato', 'aspect', 'proporcao', 'proporção'] },
]

type SaasPromptFields = {
  productVision: string
  targetAudience: string
  coreProblem: string
  keyWorkflows: string
  differentiators: string
  monetization: string
  techStack: string
  launchPlan: string
}

const DEFAULT_SAAS_VALUES: SaasPromptFields = {
  productVision: 'Descreva rapidamente o produto e o resultado transformador que ele entrega.',
  targetAudience: 'Defina o perfil das pessoas ou empresas que mais sentem a dor descrita.',
  coreProblem: 'Qual a dor crítica que precisa ser resolvida imediatamente?',
  keyWorkflows: 'Liste os fluxos principais que entregam valor no dia a dia.',
  differentiators: 'Mostre o que torna a solução impossível de ser ignorada.',
  monetization: 'Detalhe como o negócio captura valor de forma previsível.',
  techStack: 'Sugira tecnologias, integrações e APIs que aceleram o desenvolvimento.',
  launchPlan: 'Explique como validar, lançar e escalar a solução nos próximos 90 dias.',
}

type SaasPromptKey = keyof SaasPromptFields

type SaasKeywordMap = {
  field: SaasPromptKey
  tokens: string[]
  polish?: boolean
}

const SAAS_KEYWORDS: SaasKeywordMap[] = [
  { field: 'productVision', tokens: ['visao', 'visão', 'proposta', 'idea', 'ideia', 'conceito'], polish: true },
  { field: 'targetAudience', tokens: ['publico', 'público', 'audiencia', 'cliente', 'segmento'], polish: true },
  { field: 'coreProblem', tokens: ['problema', 'dor', 'pain', 'necessidade'], polish: true },
  {
    field: 'keyWorkflows',
    tokens: ['recurso', 'recursos', 'feature', 'features', 'funcionalidade', 'fluxo', 'workflow', 'módulo', 'modulo'],
    polish: true,
  },
  {
    field: 'differentiators',
    tokens: ['diferencial', 'diferenciais', 'diferenciador', 'unique', 'vantagem', 'edge'],
    polish: true,
  },
  { field: 'monetization', tokens: ['monetizacao', 'monetization', 'modelo', 'pricing', 'receita'], polish: true },
  {
    field: 'techStack',
    tokens: ['stack', 'tech', 'tecnologia', 'integracao', 'integração', 'api', 'infra'],
    polish: true,
  },
  {
    field: 'launchPlan',
    tokens: ['lancamento', 'lançamento', 'go-to-market', 'growth', 'aquisicao', 'aquisição', 'marketing', 'escala'],
    polish: true,
  },
]

type Idea = {
  id: string
  title: string
  elevatorPitch: string
  differentiators: string[]
  monetization: string
  promptSeed: string
}

const IDEA_LIBRARY: Idea[] = [
  {
    id: 'sales-coach',
    title: 'Copiloto de Vendas com IA para WhatsApp',
    elevatorPitch:
      'Agente que aprende com o histórico das conversas e sugere respostas, ofertas e provas sociais para fechar negócios em minutos.',
    differentiators: [
      'Integração direta com CRM e planilhas existentes',
      'Resumo automático de objeções e follow-ups prioritários',
      'Modelos de mensagens adaptados ao tom da marca em PT-BR',
    ],
    monetization: 'Assinatura mensal baseada em quantidade de contatos ativos + add-ons de relatórios.',
    promptSeed:
      'Visão: Copiloto de vendas com IA para WhatsApp que atua como closer digital com contexto humano. Público: Pequenas e médias empresas que dependem de WhatsApp para fechar vendas e sofrem com respostas tardias. Problema: Leads esfriam sem acompanhamento personalizado e não existe visibilidade clara do funil. Fluxos principais: Sugestões de resposta em tempo real, agendamento automático de follow-ups, dashboards de performance e sincronização com CRM. Diferenciais: Aprende com conversas anteriores, adapta o tom da marca e prioriza objeções críticas automaticamente. Monetização: Assinatura mensal escalonada por quantidade de contatos ativos com add-ons de relatórios avançados. Stack: API oficial do WhatsApp, LangChain com modelos de linguagem, banco vetorial para histórico e integrações com HubSpot e RD Station. Lançamento: Beta fechado com 20 clientes, parceria com agências de marketing de performance e campanha de prova social em grupos de WhatsApp Business.',
  },
  {
    id: 'ai-workshop',
    title: 'Plataforma de Workshops On-demand para Times de Marketing',
    elevatorPitch:
      'Solução que transforma conteúdos de especialistas em workshops interativos, com roteiros gerados por IA e exercícios colaborativos.',
    differentiators: [
      'Playbooks prontos para lançamento de produtos em 7 dias',
      'Quiz adaptativo que identifica gaps de conhecimento do time',
      'Relatórios de engajamento por squad com recomendações de próximos passos',
    ],
    monetization: 'Licença B2B por equipe + marketplace de mentores com revenue share.',
    promptSeed:
      'Visão: Plataforma SaaS que transforma cursos gravados em workshops interativos sob demanda para times de marketing. Público: Equipes de marketing de médias empresas que precisam acelerar lançamentos e alinhar squads. Problema: Falta de treinamento aplicável ao dia a dia e dificuldade em medir progresso coletivo. Fluxos principais: Biblioteca de workshops com roteiros guiados, quizzes adaptativos, squads colaborativos e relatórios de engajamento. Diferenciais: Playbooks prontos por objetivo, exercícios co-criados por IA e recomendações de próximos passos por squad. Monetização: Licença B2B por equipe com marketplace de mentores e revenue share. Stack: Next.js para front-end, NestJS + PostgreSQL, serviços de vídeo interativo e integrações com Slack, Notion e HubSpot. Lançamento: Piloto com 5 scale-ups, pacote de onboarding white-glove e campanha ABM focada em CMOs de SaaS B2B.',
  },
  {
    id: 'ugc-studio',
    title: 'Estúdio Automatizado de Conteúdo UGC para E-commerce',
    elevatorPitch:
      'Ferramenta que gera roteiros, storyboard e assets prontos para criadores produzirem vídeos de prova social em massa.',
    differentiators: [
      'Roteiros diferentes por persona e estágio do funil',
      'Briefings que já sugerem ganchos virais e CTAs testados',
      'Entrega automática de variações otimizadas para Reels, Shorts e TikTok',
    ],
    monetization: 'Plano pró com créditos de roteiros e add-on para biblioteca de criadores parceiros.',
    promptSeed:
      'Visão: Estúdio SaaS que automatiza roteiros e assets para criadores UGC entregarem vídeos de prova social em escala. Público: Marcas DTC e e-commerces que investem pesado em anúncios sociais. Problema: Baixa consistência na produção de UGC e falta de dados para otimizar campanhas. Fluxos principais: Briefings inteligentes por persona, geração de roteiros e storyboard, workflow de aprovação e análise de performance. Diferenciais: Sugestões de ganchos virais treinados por categoria, biblioteca de creators verificados e benchmarks de conversão. Monetização: Plano pró com créditos mensais de roteiros e add-on para marketplace de criadores parceiros. Stack: React + Remix, serviços de geração de texto e vídeo com APIs de IA, storage S3, integrações com Shopify, Meta Ads e TikTok Ads. Lançamento: Parceria com 15 criadores chave, programa de referral para agências e webinars mensais com benchmarks do mercado.',
  },
  {
    id: 'ops-analytics',
    title: 'Command Center para Operações de Startups',
    elevatorPitch:
      'Dashboard único que cruza métricas de produto, suporte e finanças para prever gargalos e recomendar ações imediatas.',
    differentiators: [
      'Conectores nativos com ferramentas populares de startups',
      'Alertas preditivos alimentados por modelos de detecção de anomalias',
      'Modo executivo com narrativas geradas automaticamente para reuniões semanais',
    ],
    monetization: 'Assinatura escalonada conforme número de integrações + consultoria de setup premium.',
    promptSeed:
      'Visão: Command center SaaS que unifica métricas de produto, suporte e finanças para prever gargalos de operações. Público: Startups em fase de scale-up que precisam coordenar squads e evitar incidentes. Problema: Dados espalhados em ferramentas diferentes impedem decisões rápidas e priorização de ações. Fluxos principais: Conectores com ferramentas populares, dashboards unificados, alertas preditivos e modo executivo com narrativas automáticas. Diferenciais: Modelos de detecção de anomalias, linguagem natural para consultas e recomendações acionáveis por squad. Monetização: Assinatura escalonada conforme número de integrações com add-on de consultoria premium. Stack: Data pipeline em Python com Airbyte, armazém em Snowflake, API GraphQL, front-end em Next.js e integrações com Jira, Zendesk e Stripe. Lançamento: Programa alpha com três startups, estudos de caso detalhados e roadshow em comunidades de operações.',
  },
]

function polishText(text: string) {
  const trimmed = text.trim().replace(/\s+/g, ' ')
  if (!trimmed) return ''

  const normalizedPunctuation = trimmed
    .replace(/\s+([,;:.!?])/g, '$1')
    .replace(/([,;:.!?])(?!\s|$)/g, '$1 ')
    .replace(/\s+'/g, ' ')

  const sentences = normalizedPunctuation
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
    .map((sentence) => sentence.charAt(0).toUpperCase() + sentence.slice(1))

  let result = sentences.join(' ')
  if (!/[.!?]$/.test(result)) {
    result = `${result}.`
  }

  return result
}

function normalizeKey(key: string) {
  return key
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, '')
    .trim()
}

function ensureSentence(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return ''
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`
}

function parseVideoInput(raw: string) {
  const sections: Partial<VideoPromptFields> = {}
  const leftovers: string[] = []

  const fragments = raw
    .split(/\r?\n|\|/)
    .map((fragment) => fragment.trim())
    .filter(Boolean)

  fragments.forEach((fragment) => {
    const separatorMatch = fragment.match(/^([^:–—\-]+)[:–—\-]\s*(.+)$/u)

    if (separatorMatch) {
      const [, rawKey, rawValue] = separatorMatch
      const normalized = normalizeKey(rawKey)
      const value = rawValue.trim()

      if (!value) {
        return
      }

      const keywordEntry = VIDEO_KEYWORDS.find((entry) =>
        entry.tokens.some((token) => normalized.includes(token))
      )

      if (keywordEntry) {
        if (keywordEntry.polish) {
          sections[keywordEntry.field] = polishText(value)
        } else {
          sections[keywordEntry.field] = value
        }
        return
      }
    }

    leftovers.push(fragment)
  })

  if (leftovers.length) {
    const combined = leftovers.join(' ')
    if (combined.trim()) {
      sections.videoIdea = polishText(combined)
    }
  }

  return sections
}

function buildVideoPrompt(raw: string) {
  const parsed = parseVideoInput(raw)

  const fields: VideoPromptFields = {
    ...DEFAULT_VIDEO_VALUES,
    ...parsed,
  }

  const promptSections = [
    `Tema central: ${ensureSentence(fields.videoIdea)}`,
    `Estética visual: ${ensureSentence(fields.visualStyle)}`,
    `Movimentos de câmera: ${ensureSentence(fields.cameraMovement)}`,
    `Ritmo e atmosfera: ${ensureSentence(fields.mood)}`,
    `Elementos obrigatórios: ${ensureSentence(fields.keyElements)}`,
    fields.reference ? `Referências e sensações extras: ${ensureSentence(polishText(fields.reference))}` : undefined,
    `Duração planejada: ${ensureSentence(fields.duration)}`,
    `Formato: ${fields.aspectRatio}, resolução 4K, 60fps, profundidade de campo cinemática.`,
  ].filter(Boolean) as string[]

  const closingInstruction =
    'Priorize narrativa fluida, continuidade visual e transições orgânicas. Se algum elemento estiver ambíguo, escolha a opção mais elegante e cinematográfica.'

  return `Sora 2, gere um vídeo imersivo seguindo as instruções abaixo. ${promptSections.join(' ')} ${closingInstruction}`
}

function parseSaasInput(raw: string) {
  const sections: Partial<SaasPromptFields> = {}
  const leftovers: string[] = []

  const fragments = raw
    .split(/\r?\n|\|/)
    .map((fragment) => fragment.trim())
    .filter(Boolean)

  fragments.forEach((fragment) => {
    const separatorMatch = fragment.match(/^([^:–—\-]+)[:–—\-]\s*(.+)$/u)

    if (separatorMatch) {
      const [, rawKey, rawValue] = separatorMatch
      const normalized = normalizeKey(rawKey)
      const value = rawValue.trim()

      if (!value) {
        return
      }

      const keywordEntry = SAAS_KEYWORDS.find((entry) =>
        entry.tokens.some((token) => normalized.includes(token))
      )

      if (keywordEntry) {
        sections[keywordEntry.field] = keywordEntry.polish ? polishText(value) : value
        return
      }
    }

    leftovers.push(fragment)
  })

  if (leftovers.length) {
    const combined = leftovers.join(' ')
    if (combined.trim()) {
      sections.productVision = polishText(combined)
    }
  }

  return sections
}

function buildSaasPrompt(raw: string) {
  const parsed = parseSaasInput(raw)

  const fields: SaasPromptFields = {
    ...DEFAULT_SAAS_VALUES,
    ...parsed,
  }

  const promptSections = [
    `Visão do produto: ${ensureSentence(fields.productVision)}`,
    `Público-alvo: ${ensureSentence(fields.targetAudience)}`,
    `Problema central: ${ensureSentence(fields.coreProblem)}`,
    `Fluxos essenciais: ${ensureSentence(fields.keyWorkflows)}`,
    `Diferenciais competitivos: ${ensureSentence(fields.differentiators)}`,
    `Monetização: ${ensureSentence(fields.monetization)}`,
    `Stack e integrações: ${ensureSentence(fields.techStack)}`,
    `Plano de lançamento: ${ensureSentence(fields.launchPlan)}`,
  ]

  const closingInstruction =
    'Entregue a resposta em cinco blocos claros: visão executiva, funcionalidades priorizadas, arquitetura técnica sugerida, backlog das próximas 4 semanas e snippet inicial de código (com stack recomendada). Destacar oportunidades de automação e integrações críticas.'

  return `Atue como product manager e tech lead senior. Construa um blueprint completo para um novo SaaS seguindo as diretrizes abaixo. ${promptSections.join(' ')} ${closingInstruction}`
}

export default function App() {
  const [draft, setDraft] = useState('')
  const [hasGenerated, setHasGenerated] = useState(false)
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<TabKey>('prompt')
  const [ideaDraft, setIdeaDraft] = useState('')
  const [ideaPrompt, setIdeaPrompt] = useState('')
  const [ideaCopied, setIdeaCopied] = useState(false)

  const promptStats = useMemo(() => {
    if (!hasGenerated) return null
    const trimmed = draft.trim()
    if (!trimmed) return null

    return {
      words: trimmed.split(/\s+/).length,
      characters: trimmed.length,
    }
  }, [draft, hasGenerated])

  const canGenerate = draft.trim().length > 0
  const ideaDraftHasContent = ideaDraft.trim().length > 0
  const canGenerateFromIdea = ideaDraftHasContent

  const handleGenerate = () => {
    if (!canGenerate) return
    const prompt = buildVideoPrompt(draft)
    setDraft(prompt)
    setHasGenerated(true)
    setCopied(false)
  }

  const handleReset = () => {
    setDraft('')
    setHasGenerated(false)
    setCopied(false)
  }

  const handleCopy = async () => {
    if (!hasGenerated) return

    try {
      await navigator.clipboard.writeText(draft)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch (error) {
      console.error('Não foi possível copiar o prompt', error)
    }
  }

  const handlePolishIdea = () => {
    if (!ideaDraftHasContent) return
    setIdeaDraft((prev) => polishText(prev))
  }

  const handleGenerateFromIdea = () => {
    if (!canGenerateFromIdea) return
    const prompt = buildSaasPrompt(ideaDraft)
    setIdeaPrompt(prompt)
    setIdeaCopied(false)
  }

  const handleCopyIdeaPrompt = async () => {
    if (!ideaPrompt.trim()) return

    try {
      await navigator.clipboard.writeText(ideaPrompt)
      setIdeaCopied(true)
      setTimeout(() => setIdeaCopied(false), 1800)
    } catch (error) {
      console.error('Não foi possível copiar o prompt', error)
    }
  }

  const handleGenerateIdeaFromSeed = (seed: string) => {
    const trimmed = seed.trim()
    if (!trimmed) return

    setIdeaDraft(trimmed)
    const prompt = buildSaasPrompt(trimmed)
    setIdeaPrompt(prompt)
    setIdeaCopied(false)
  }

  const ideaPromptStats = useMemo(() => {
    if (!ideaPrompt.trim()) return null
    const trimmed = ideaPrompt.trim()
    return {
      words: trimmed.split(/\s+/).length,
      characters: trimmed.length,
    }
  }, [ideaPrompt])

  return (
    <div className="page">
      <main className="canvas" role="main">
        <header>
          <Sparkles aria-hidden className="badge-icon" />
          <p className="badge">Prompt rápido para Sora 2</p>
          <h1>Transforme sua ideia em um prompt pronto</h1>
          <p className="description">
            Escolha entre lapidar um prompt cinematográfico para o Sora 2 ou mergulhar na aba de ideias para gerar blueprints reais de SaaS com instruções de código prontas.
          </p>
        </header>

        <nav className="tabs" aria-label="Seções principais">
          <button
            type="button"
            className={`tab ${activeTab === 'prompt' ? 'active' : ''}`}
            onClick={() => setActiveTab('prompt')}
          >
            <Sparkles size={16} aria-hidden /> Gerador de prompt
          </button>
          <button
            type="button"
            className={`tab ${activeTab === 'ideas' ? 'active' : ''}`}
            onClick={() => setActiveTab('ideas')}
          >
            <Lightbulb size={16} aria-hidden /> Ideias reais de SaaS
          </button>
        </nav>

        {activeTab === 'prompt' ? (
          <>
            <p className="description secondary">
              Você pode separar campos usando rótulos como <strong>"Estilo:"</strong> ou <strong>"Elementos:"</strong>. Ao
              gerar, o texto é substituído pelo prompt final.
            </p>
            <label className="sr-only" htmlFor="prompt-box">
              Caixa de texto para ideia ou prompt final
            </label>
            <textarea
              id="prompt-box"
              className="prompt-box"
              placeholder={
                hasGenerated
                  ? 'Clique em Limpar para começar novamente.'
                  : 'Ex.: Ideia: garota flutuando numa cidade neon com drones coreografados\nEstilo: realismo mágico cinematográfico\nElementos: partículas brilhantes, reflexos molhados, constelações holográficas'
              }
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value)
                setHasGenerated(false)
                setCopied(false)
              }}
            />

            <div className="actions">
              <button
                type="button"
                className="primary"
                disabled={!canGenerate}
                onClick={handleGenerate}
              >
                <Sparkles size={18} aria-hidden /> {hasGenerated ? 'Gerar novamente' : 'Gerar prompt'}
              </button>
              <button type="button" className="secondary" onClick={handleReset}>
                <RotateCcw size={18} aria-hidden /> Limpar
              </button>
              <button
                type="button"
                className="ghost"
                onClick={handleCopy}
                disabled={!hasGenerated}
              >
                {copied ? (
                  <>
                    <Check size={18} aria-hidden /> Copiado!
                  </>
                ) : (
                  <>
                    <Copy size={18} aria-hidden /> Copiar
                  </>
                )}
              </button>
            </div>

            {promptStats ? (
              <p className="footnote">
                Prompt final com <strong>{promptStats.words}</strong> palavras e{' '}
                <strong>{promptStats.characters}</strong> caracteres.
              </p>
            ) : (
              <p className="footnote">O prompt gerado substitui o texto nesta mesma caixa.</p>
            )}
          </>
        ) : (
          <section className="idea-panel" aria-labelledby="idea-title">
            <div className="idea-panel__intro">
              <BrainCircuit size={22} aria-hidden />
              <div>
                <h2 id="idea-title">Ideias quentes para lançar agora</h2>
                <p>
                  Use essas tendências reais como ponto de partida ou escreva sua própria visão no laboratório ao lado. Gere um blueprint completo de SaaS sem misturar com o gerador de vídeo.
                </p>
              </div>
            </div>
            <div className="idea-workbench">
              <div className="idea-lab" aria-labelledby="idea-lab-title">
                <header className="idea-lab__header">
                  <div>
                    <h3 id="idea-lab-title">Laboratório de ideias</h3>
                    <p>
                      Rascunhe conceitos de SaaS, polir o texto e gere um prompt orientado a código na hora. As ideias fixas continuam logo ao lado para inspirar.
                    </p>
                  </div>
                  <div className="idea-lab__stats">
                    {ideaPromptStats ? (
                      <span>
                        {ideaPromptStats.words} palavras · {ideaPromptStats.characters} caracteres
                      </span>
                    ) : (
                      <span>Seu blueprint aparece aqui após gerar.</span>
                    )}
                  </div>
                </header>
                <label className="sr-only" htmlFor="idea-draft">
                  Área para escrever e lapidar ideias de SaaS
                </label>
                <textarea
                  id="idea-draft"
                  className="idea-lab__input"
                  placeholder="Descreva sua ideia de SaaS. Use rótulos como Visão:, Público:, Problema:, Recursos: para ter um prompt ainda mais completo."
                  value={ideaDraft}
                  onChange={(event) => {
                    setIdeaDraft(event.target.value)
                  }}
                />
                <div className="idea-lab__actions">
                  <button
                    type="button"
                    className="ghost"
                    disabled={!ideaDraftHasContent}
                    onClick={handlePolishIdea}
                  >
                    <Sparkles size={16} aria-hidden /> Polir texto
                  </button>
                  <button
                    type="button"
                    className="secondary"
                    disabled={!ideaDraftHasContent}
                    onClick={() => {
                      setIdeaDraft('')
                      setIdeaPrompt('')
                      setIdeaCopied(false)
                    }}
                  >
                    <RotateCcw size={16} aria-hidden /> Limpar rascunho
                  </button>
                  <button
                    type="button"
                    className="primary"
                    disabled={!canGenerateFromIdea}
                    onClick={handleGenerateFromIdea}
                  >
                    <Sparkles size={16} aria-hidden /> Gerar prompt de SaaS
                  </button>
                </div>
                {ideaPrompt ? (
                  <div className="idea-lab__result" aria-live="polite">
                    <h4>Prompt SaaS gerado</h4>
                    <p>{ideaPrompt}</p>
                    <div className="idea-lab__result-actions">
                      <button type="button" className="primary" onClick={handleCopyIdeaPrompt}>
                        {ideaCopied ? (
                          <>
                            <Check size={16} aria-hidden /> Prompt copiado!
                          </>
                        ) : (
                          <>
                            <Copy size={16} aria-hidden /> Copiar prompt de SaaS
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
              <div className="idea-grid" aria-label="Coleção de ideias em alta">
                {IDEA_LIBRARY.map((idea) => (
                  <article key={idea.id} className="idea-card">
                    <header>
                      <h3>{idea.title}</h3>
                      <p>{idea.elevatorPitch}</p>
                    </header>
                    <div className="idea-card__content">
                      <h4>Diferenciais que chamam atenção</h4>
                      <ul>
                        {idea.differentiators.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                      <p className="idea-card__monetization">
                        <strong>Modelo de monetização:</strong> {idea.monetization}
                      </p>
                    </div>
                    <div className="idea-card__footer">
                      <button
                        type="button"
                        className="ghost"
                        onClick={() => {
                          setIdeaDraft(idea.promptSeed)
                          setIdeaPrompt('')
                          setIdeaCopied(false)
                        }}
                      >
                        <Lightbulb size={16} aria-hidden /> Carregar no laboratório
                      </button>
                      <button
                        type="button"
                        className="idea-card__cta"
                        onClick={() => handleGenerateIdeaFromSeed(idea.promptSeed)}
                      >
                        <Sparkles size={16} aria-hidden /> Gerar prompt SaaS agora
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
