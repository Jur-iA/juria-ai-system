import { Check, Copy, RotateCcw, Sparkles } from 'lucide-react'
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

  return (
    <div className="page">
      <main className="canvas" role="main">
        <header>
          <Sparkles aria-hidden className="badge-icon" />
          <p className="badge">Prompt rápido para Sora 2</p>
          <h1>Transforme sua ideia em um prompt pronto</h1>
          <p className="description">
            Digite sua ideia no quadrado abaixo. Você pode opcionalmente separar campos usando rótulos como
            <strong> "Estilo:"</strong> ou <strong>"Elementos:"</strong>. Ao gerar, o texto é substituído pelo prompt final.
          </p>
        </header>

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
      </main>
    </div>
  )
}
