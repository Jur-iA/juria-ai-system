import { Check, Copy, Sparkles, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'

type PolishableField =
  | 'videoIdea'
  | 'visualStyle'
  | 'cameraMovement'
  | 'mood'
  | 'keyElements'
  | 'reference'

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

const DEFAULT_VALUES = {
  videoIdea:
    'Cena de uma garota flutuando em uma cidade futurista com néon, enquanto drones fazem coreografias sincronizadas',
  visualStyle:
    'realismo mágico com toques de anime cinematográfico, iluminação volumétrica, cores vibrantes e contraste alto',
  cameraMovement:
    'traveling contínuo em 360º, aproximação suave no rosto da personagem e transição para um plano aberto ao final',
  mood: 'sensação de descoberta épica e encantamento tecnológico',
  keyElements:
    'partículas brilhantes em torno da personagem, drones com luzes em forma de constelações, reflexos molhados nas ruas',
  reference:
    'inspirado em Blade Runner 2049, trilha ambiente etérea com batidas lentas, leve vibração holográfica',
  aspectRatio: '16:9',
  duration: '12 segundos',
}

export default function App() {
  const [videoIdea, setVideoIdea] = useState(DEFAULT_VALUES.videoIdea)
  const [visualStyle, setVisualStyle] = useState(DEFAULT_VALUES.visualStyle)
  const [cameraMovement, setCameraMovement] = useState(DEFAULT_VALUES.cameraMovement)
  const [mood, setMood] = useState(DEFAULT_VALUES.mood)
  const [keyElements, setKeyElements] = useState(DEFAULT_VALUES.keyElements)
  const [reference, setReference] = useState(DEFAULT_VALUES.reference)
  const [aspectRatio, setAspectRatio] = useState(DEFAULT_VALUES.aspectRatio)
  const [duration, setDuration] = useState(DEFAULT_VALUES.duration)
  const [copied, setCopied] = useState(false)

  const polishField = (field: PolishableField) => {
    const updaters: Record<PolishableField, [string, (value: string) => void]> = {
      videoIdea: [videoIdea, setVideoIdea],
      visualStyle: [visualStyle, setVisualStyle],
      cameraMovement: [cameraMovement, setCameraMovement],
      mood: [mood, setMood],
      keyElements: [keyElements, setKeyElements],
      reference: [reference, setReference],
    }

    const [value, setter] = updaters[field]
    setter(polishText(value))
  }

  const polishAll = () => {
    setVideoIdea((value) => polishText(value))
    setVisualStyle((value) => polishText(value))
    setCameraMovement((value) => polishText(value))
    setMood((value) => polishText(value))
    setKeyElements((value) => polishText(value))
    setReference((value) => polishText(value))
  }

  const resetAll = () => {
    setVideoIdea(DEFAULT_VALUES.videoIdea)
    setVisualStyle(DEFAULT_VALUES.visualStyle)
    setCameraMovement(DEFAULT_VALUES.cameraMovement)
    setMood(DEFAULT_VALUES.mood)
    setKeyElements(DEFAULT_VALUES.keyElements)
    setReference(DEFAULT_VALUES.reference)
    setAspectRatio(DEFAULT_VALUES.aspectRatio)
    setDuration(DEFAULT_VALUES.duration)
  }

  const prompt = useMemo(() => {
    const sections = [
      `Tema central: ${videoIdea}.`,
      `Estética visual: ${visualStyle}.`,
      `Movimentos de câmera: ${cameraMovement}.`,
      `Ritmo e atmosfera: ${mood}.`,
      `Elementos obrigatórios: ${keyElements}.`,
      reference ? `Referências e sensações extras: ${reference}.` : undefined,
      `Duração planejada: ${duration}.`,
      `Formato: ${aspectRatio}, resolução 4K, 60fps, profundidade de campo cinemática.`,
    ].filter(Boolean)

    const closingInstruction =
      'Priorize narrativa fluida, continuidade visual e transições orgânicas. Se algum elemento estiver ambíguo, escolha a opção mais elegante e cinematográfica.'

    return `Sora 2, gere um vídeo imersivo seguindo as instruções abaixo. ${sections.join(' ')} ${closingInstruction}`
  }, [
    videoIdea,
    visualStyle,
    cameraMovement,
    mood,
    keyElements,
    reference,
    duration,
    aspectRatio,
  ])

  const promptStats = useMemo(() => {
    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt) {
      return { words: 0, characters: 0 }
    }

    return {
      words: trimmedPrompt.split(/\s+/).length,
      characters: trimmedPrompt.length,
    }
  }, [prompt])

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch (error) {
      console.error('Não foi possível copiar o prompt', error)
    }
  }

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">Gerador de Prompt</p>
          <h1>
            Prompt Designer para <span>Sora 2</span>
          </h1>
          <p className="subtitle">
            Estruture ideias cinematográficas, refine a escrita com um clique e exporte um prompt completo pronto para o
            Sora 2 transformar em vídeo.
          </p>
        </div>
        <Sparkles className="hero-icon" aria-hidden />
      </header>

      <main className="grid">
        <section className="panel">
          <header className="panel-header">
            <div>
              <h2>Defina a sua cena</h2>
              <p>Preencha as seções abaixo e use o botão de polimento para melhorar qualquer texto.</p>
            </div>
            <div className="header-actions">
              <button type="button" className="action" onClick={polishAll}>
                <Sparkles size={16} aria-hidden /> Polir tudo
              </button>
              <button type="button" className="ghost" onClick={resetAll}>
                <RotateCcw size={16} aria-hidden /> Limpar campos
              </button>
            </div>
          </header>

          <div className="form-group">
            <label htmlFor="idea">Ideia principal</label>
            <div className="input-with-action">
              <textarea
                id="idea"
                value={videoIdea}
                onChange={(event) => setVideoIdea(event.target.value)}
                rows={3}
                placeholder="Descreva o que deve acontecer no vídeo"
              />
              <button type="button" onClick={() => polishField('videoIdea')} className="action">
                <Sparkles size={16} aria-hidden /> Arrumar texto
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="visual">Estilo visual</label>
            <div className="input-with-action">
              <textarea
                id="visual"
                value={visualStyle}
                onChange={(event) => setVisualStyle(event.target.value)}
                rows={3}
                placeholder="Ex.: estética futurista, luz suave, cores vibrantes"
              />
              <button type="button" onClick={() => polishField('visualStyle')} className="action">
                <Sparkles size={16} aria-hidden /> Arrumar texto
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="camera">Câmera e movimento</label>
            <div className="input-with-action">
              <textarea
                id="camera"
                value={cameraMovement}
                onChange={(event) => setCameraMovement(event.target.value)}
                rows={2}
                placeholder="Detalhe planos, movimentos e transições"
              />
              <button type="button" onClick={() => polishField('cameraMovement')} className="action">
                <Sparkles size={16} aria-hidden /> Arrumar texto
              </button>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="mood">Clima e ritmo</label>
              <div className="input-with-action">
                <textarea
                  id="mood"
                  value={mood}
                  onChange={(event) => setMood(event.target.value)}
                  rows={2}
                  placeholder="Sensações, energia e narrativa"
                />
                <button type="button" onClick={() => polishField('mood')} className="action">
                  <Sparkles size={16} aria-hidden /> Arrumar texto
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="duration">Duração</label>
              <input
                id="duration"
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                placeholder="Ex.: 8 segundos"
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="aspect">Formato</label>
              <select
                id="aspect"
                value={aspectRatio}
                onChange={(event) => setAspectRatio(event.target.value)}
              >
                <option value="16:9">16:9 (horizontal)</option>
                <option value="9:16">9:16 (vertical)</option>
                <option value="1:1">1:1 (quadrado)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="elements">Elementos essenciais</label>
              <div className="input-with-action">
                <textarea
                  id="elements"
                  value={keyElements}
                  onChange={(event) => setKeyElements(event.target.value)}
                  rows={2}
                  placeholder="Itens, efeitos ou símbolos que não podem faltar"
                />
                <button type="button" onClick={() => polishField('keyElements')} className="action">
                  <Sparkles size={16} aria-hidden /> Arrumar texto
                </button>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reference">Referências e detalhes extras</label>
            <div className="input-with-action">
              <textarea
                id="reference"
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                rows={2}
                placeholder="Trilhas, inspirações, sensações complementares"
              />
              <button type="button" onClick={() => polishField('reference')} className="action">
                <Sparkles size={16} aria-hidden /> Arrumar texto
              </button>
            </div>
          </div>
        </section>

        <section className="panel prompt-panel">
          <header>
            <h2>Prompt final</h2>
            <p>Revise, copie e cole diretamente no Sora 2.</p>
          </header>
          <div className="prompt-box">
            <textarea readOnly value={prompt} rows={16} />
            <div className="prompt-meta">
              <span>
                <strong>{promptStats.words}</strong> palavras
              </span>
              <span>
                <strong>{promptStats.characters}</strong> caracteres
              </span>
            </div>
            <button type="button" className="copy" onClick={copyPrompt}>
              {copied ? (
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
        </section>
      </main>
    </div>
  )
}
