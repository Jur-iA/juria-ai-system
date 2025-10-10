import { BrainCircuit, Check, Copy, Lightbulb, RotateCcw, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'

type PromptFields = {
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

const DEFAULT_VALUES: PromptFields = {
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

type PromptKey = keyof PromptFields

type KeywordMap = {
  field: PromptKey
  tokens: string[]
  polish?: boolean
}

const KEYWORDS: KeywordMap[] = [
  { field: 'videoIdea', tokens: ['ideia', 'idea', 'tema', 'conceito', 'cena'], polish: true },
  { field: 'visualStyle', tokens: ['estilo', 'visual', 'look'], polish: true },
  { field: 'cameraMovement', tokens: ['camera', 'movimento', 'movimentos'], polish: true },
  { field: 'mood', tokens: ['clima', 'ritmo', 'mood', 'sensacao', 'sensação'], polish: true },
  { field: 'keyElements', tokens: ['elementos', 'detalhes', 'itens'], polish: true },
  { field: 'reference', tokens: ['referencias', 'referências', 'inspiracoes', 'inspirações'], polish: true },
  { field: 'duration', tokens: ['duracao', 'duração', 'tempo'] },
  { field: 'aspectRatio', tokens: ['formato', 'aspect', 'proporcao', 'proporção'] },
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
      'Ideia: agente de IA no WhatsApp atuando como closer humano, analisando contexto e sugerindo respostas personalizadas. Estilo: interface SaaS moderna com dashboards em tempo real. Elementos: cartões de clientes, alertas de follow-up, indicadores de conversão em alta.',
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
      'Ideia: plataforma SaaS exibindo biblioteca de workshops de marketing, quizzes dinâmicos e insights de equipe. Estilo: design colaborativo, elementos de sticky notes digitais e dashboards com cards coloridos. Elementos: avatares dos participantes, barra de progresso do workshop, gráficos de engajamento.',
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
      'Ideia: hub central onde marcas lançam campanhas de UGC e recebem roteiros personalizados por persona. Estilo: estética vibrante com layout inspirado em estúdios criativos. Elementos: storyboards digitais, painel Kanban de criadores, timelines com entregas aprovadas.',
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
      'Ideia: sala de controle futurista exibindo dashboards integrados de produto, suporte e finanças com alertas inteligentes. Estilo: visual data-driven sofisticado com luzes azuis e roxas. Elementos: gráficos holográficos, cartões de tarefas acionáveis, painel com alertas preditivos.',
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

function parseInput(raw: string) {
  const sections: Partial<PromptFields> = {}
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

      const keywordEntry = KEYWORDS.find((entry) =>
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

function buildPrompt(raw: string) {
  const parsed = parseInput(raw)

  const fields: PromptFields = {
    ...DEFAULT_VALUES,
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
    const prompt = buildPrompt(draft)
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
    const prompt = buildPrompt(ideaDraft)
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

  const handlePushIdeaToEditor = (payload?: string) => {
    const content = payload ?? (ideaPrompt.trim() ? ideaPrompt : ideaDraft)
    if (!content.trim()) return

    setDraft(content)
    setHasGenerated(!!ideaPrompt.trim())
    setCopied(false)
    setActiveTab('prompt')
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
            Digite sua ideia no quadrado abaixo ou comece com uma das sugestões de apps e SaaS que estão bombando agora.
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
                  Use essas tendências reais como ponto de partida ou escreva sua própria visão no laboratório ao lado. Gere o
                  prompt sem sair daqui ou envie para o editor principal.
                </p>
              </div>
            </div>
            <div className="idea-workbench">
              <div className="idea-lab" aria-labelledby="idea-lab-title">
                <header className="idea-lab__header">
                  <div>
                    <h3 id="idea-lab-title">Laboratório de ideias</h3>
                    <p>
                      Rascunhe conceitos de SaaS, polir o texto e gere um prompt imediato. As ideias fixas continuam logo ao
                      lado para inspirar.
                    </p>
                  </div>
                  <div className="idea-lab__stats">
                    {ideaPromptStats ? (
                      <span>
                        {ideaPromptStats.words} palavras · {ideaPromptStats.characters} caracteres
                      </span>
                    ) : (
                      <span>Seu prompt aparece aqui após gerar.</span>
                    )}
                  </div>
                </header>
                <label className="sr-only" htmlFor="idea-draft">
                  Área para escrever e lapidar ideias de SaaS
                </label>
                <textarea
                  id="idea-draft"
                  className="idea-lab__input"
                  placeholder="Descreva sua ideia, ex.: Plataforma que automatiza onboarding de clientes enterprise com métricas em tempo real..."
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
                    <Sparkles size={16} aria-hidden /> Gerar prompt aqui
                  </button>
                </div>
                {ideaPrompt ? (
                  <div className="idea-lab__result" aria-live="polite">
                    <h4>Prompt gerado</h4>
                    <p>{ideaPrompt}</p>
                    <div className="idea-lab__result-actions">
                      <button
                        type="button"
                        className="primary"
                        onClick={() => handlePushIdeaToEditor()}
                      >
                        <Sparkles size={16} aria-hidden /> Usar no editor principal
                      </button>
                      <button
                        type="button"
                        className="ghost"
                        onClick={handleCopyIdeaPrompt}
                      >
                        {ideaCopied ? (
                          <>
                            <Check size={16} aria-hidden /> Copiado!
                          </>
                        ) : (
                          <>
                            <Copy size={16} aria-hidden /> Copiar prompt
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
                        onClick={() => {
                          handlePushIdeaToEditor(idea.promptSeed)
                          setIdeaPrompt('')
                        }}
                      >
                        <Sparkles size={16} aria-hidden /> Ir direto para o gerador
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
