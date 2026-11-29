import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/bitcount-prop-single/500.css'
import '@fontsource-variable/bitcount-prop-single/elsh.css'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource-variable/nunito'
import { story } from './story.js'
import { MemoryGame } from './memory.jsx'
import './styles.css'

const chapters = ['Estrelas', 'Desafio', 'Presente', 'Pedido', 'Resposta']
const starPositions = [[16, 32], [25, 68], [76, 23], [85, 63]]
const escapePositions = [[1, 3], [2, 1], [1, 1], [2, 2]]

export function Pixel({ name, className = '' }) {
  return <img className={'pixel ' + className} src={'/pixels/' + name + '.png'} alt="" aria-hidden="true" draggable="false" />
}

function Button({ children, variant = 'primary', ...props }) {
  return <button type="button" className={'button ' + variant} {...props}>{children}</button>
}

function Heading({ children, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    if (document.activeElement !== document.body || window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    ref.current.focus({ preventScroll: true })
  }, [])
  return <h1 ref={ref} tabIndex={-1} className={className}>{children}</h1>
}

function Modal({ title, onDismiss, children, className = '' }) {
  const ref = useRef(null)
  const opener = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    opener.current = document.activeElement
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function dismiss() {
    ref.current.close()
    opener.current?.focus({ preventScroll: true })
    onDismiss()
  }

  return (
    <dialog ref={ref} className={'modal ' + className} aria-labelledby="modal-title"
      onCancel={(event) => { event.preventDefault(); dismiss() }}>
      <Button variant="close" onClick={dismiss} aria-label="Fechar janela" autoFocus>×</Button>
      <h2 id="modal-title">{title}</h2>
      {typeof children === 'function' ? children(dismiss) : children}
    </dialog>
  )
}

function Cover({ onStart }) {
  return (
    <main className="cover">
      <div className="cover-copy">
        <Heading>
          {story.coverTitle.map((line, index) => (
            <span key={line}>{line}{index === story.coverTitle.length - 1 && <Pixel name="heart-outline" />}</span>
          ))}
        </Heading>
        <p>{story.coverNote.map((line) => <span key={line}>{line}</span>)}</p>
        <Button onClick={onStart}>Começar <span aria-hidden="true">♡</span></Button>
      </div>
    </main>
  )
}

function StarQuote({ star, onClose }) {
  const emphasisStart = star.text.indexOf(star.emphasis)
  const emphasisEnd = emphasisStart + star.emphasis.length

  return (
    <figure className="star-bubble">
      <button type="button" className="bubble-close" onClick={onClose} aria-label="Fechar mensagem">×</button>
      <figcaption>{star.title}</figcaption>
      <blockquote>
        <p>
          <span className="star-quote-mark">“</span>
          {emphasisStart === -1 ? star.text : (
            <>
              {star.text.slice(0, emphasisStart)}
              <strong>{star.emphasis}</strong>
              {star.text.slice(emphasisEnd)}
            </>
          )}
          <span className="star-quote-mark">”</span>
        </p>
      </blockquote>
      <p className="star-signature">— {star.signature}</p>
    </figure>
  )
}

function Stars({ onContinue }) {
  const [seen, setSeen] = useState([])
  const [active, setActive] = useState(null)
  const starButtons = useRef([])
  const message = story.stars[active]
  const complete = seen.length === story.stars.length

  function open(index) {
    setActive(index)
    setSeen((previous) => previous.includes(index) ? previous : [...previous, index])
  }

  function close() {
    starButtons.current[active]?.focus({ preventScroll: true })
    setActive(null)
  }

  return (
    <section className="intro" aria-label="Céu interativo"
      onKeyDown={(event) => { if (event.key === 'Escape' && message) close() }}>
      <div className="intro-heading">
        <p className="chapter-label"><Pixel name="spark" /> CAPÍTULO 01 <span> / </span> ESTRELAS</p>
        <Heading>{story.title[0]}<br /><em>{story.title[1]}</em></Heading>
        <p className="lead">{story.introduction}</p>
      </div>

      <div className="constellation">
        <img className="couple intro-couple" src="/art/casal.png" alt="Dois avatares em pixel art, juntos sob as estrelas" />
        {story.stars.map((star, index) => {
          const [x, y] = starPositions[index % starPositions.length]
          return (
            <div className="star-point" key={index} style={{ '--x': x + '%', '--y': y + '%' }}>
              <button type="button" className={'star-button' + (seen.includes(index) ? ' discovered' : '')}
                ref={(element) => { starButtons.current[index] = element }}
                onClick={() => active === index ? close() : open(index)}
                aria-expanded={active === index}
                aria-label={'Estrela ' + (index + 1) + (seen.includes(index) ? ', descoberta: ' + star.title : ', por descobrir')}>
                <Pixel name={seen.includes(index) ? 'pink-star' : 'star'} />
              </button>
              {active === index && (
                <>
                  <StarQuote star={star} onClose={close} />
                  <span className="bubble-tip" aria-hidden="true" />
                </>
              )}
            </div>
          )
        })}
      </div>

      <div className="sky-card">
        <div className="sky-message">
          <strong>Toque nas estrelas</strong>
          <p>Cada estrela iluminada guarda uma mensagem pra você.</p>
        </div>
        <div className="sr-only" role="status">{message && message.title + '. ' + message.text + ' — ' + message.signature}</div>
        <div className="sky-progress">
          <span><Pixel name="pink-star" /> {seen.length} de {story.stars.length} estrelas</span>
          <Button onClick={onContinue} disabled={!complete}>Continuar <span aria-hidden="true">→</span></Button>
        </div>
      </div>
    </section>
  )
}

function Particles({ hearts = false }) {
  return <div className="particles" aria-hidden="true">
    {Array.from({ length: 22 }, (_, index) => (
      <span key={index} style={{ '--left': ((index * 53 + 19) % 100) + '%', '--delay': (index % 7) * .13 + 's', '--drift': ((index % 5) - 2) * 35 + 'px' }}>
        <Pixel name={hearts && index % 2 ? 'heart' : 'star'} className={'particle particle-' + index % 3} />
      </span>
    ))}
  </div>
}

function Scene({ chapter, title, children, decoration, className = '' }) {
  return <section className={'scene ' + className}>
    <p className="chapter-label"><Pixel name="spark" /> CAPÍTULO 0{chapter} <span> / </span> {chapters[chapter - 1].toUpperCase()}</p>
    {decoration}
    <Heading>{title}</Heading>
    {children}
  </section>
}

function Photo({ photo }) {
  const [failed, setFailed] = useState(false)
  return photo.src && !failed
    ? <img src={photo.src} alt={photo.alt} onError={() => setFailed(true)} />
    : <div className="photo-placeholder"><Pixel name="camera" /><span>{photo.alt}</span></div>
}

function Gift({ onContinue }) {
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)
  const [selected, setSelected] = useState(null)
  const album = useRef(null)

  useEffect(() => {
    if (!open) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timeout = window.setTimeout(() => setReady(true), reduced ? 0 : 620)
    return () => window.clearTimeout(timeout)
  }, [open])

  useEffect(() => {
    if (ready) album.current.focus()
  }, [ready])

  return (
    <Scene chapter={3} title={ready ? 'Pequenas lembranças' : 'Um presente pra você'} className="gift-scene">
      <p className="lead">{story.gift}</p>
      {ready && (
          <div className="photos" ref={album} tabIndex={-1} role="group" aria-label="Álbum de lembranças ilustradas">
            {story.photos.map((photo, index) => (
              <button type="button" className="polaroid" key={index} aria-label={'Ampliar ' + photo.alt}
                style={{ '--photo-delay': index * 110 + 'ms' }} onClick={() => setSelected(index)}>
                <Photo photo={photo} />
                <span className="caption">{photo.caption}</span>
              </button>
            ))}
          </div>
      )}
      <div className={'gift-box' + (open ? ' unwrapped' : '') + (ready ? ' gift-revealed' : '')} aria-hidden="true">
        <img className="pixel gift-closed" src="/art/presente-fechado.png" alt="" />
        <img className="pixel gift-open" src="/art/presente-aberto.png" alt="" />
        {open && <Particles hearts />}
      </div>
      {ready
        ? <Button onClick={onContinue}>Tem mais uma coisa… <span aria-hidden="true">→</span></Button>
        : <Button onClick={() => setOpen(true)} disabled={open}>{open ? 'Abrindo…' : 'Abrir presente'} <span aria-hidden="true">♡</span></Button>}
      {selected !== null && (
        <Modal title={story.photos[selected].alt} onDismiss={() => setSelected(null)} className="photo-modal">
          <Photo photo={story.photos[selected]} />
          <p>{story.photos[selected].caption}</p>
        </Modal>
      )}
    </Scene>
  )
}

function Proposal({ onYes, onLater }) {
  const [thinking, setThinking] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [column, row] = escapePositions[attempt]

  function dodge(event) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || event.detail === 0) {
      onLater()
      return
    }
    setAttempt((position) => (position + 1) % escapePositions.length)
  }

  return (
    <section className="final-scene proposal-scene">
      <div className="proposal-heading">
        <p>{story.proposalNote}</p>
        <Pixel name="heart-outline" className="proposal-heart" />
        <Heading>{story.proposal}</Heading>
      </div>
      <img className="couple final-couple" src="/art/casal-costas.png" alt="Os dois avatares sentados juntos, olhando o céu" />
      <div className="actions final-actions">
        <Button variant="final-button rose-button" onClick={onYes}>Sim! <span aria-hidden="true">♡</span></Button>
        <Button variant="final-button dusk-button" onClick={() => { setAttempt(0); setThinking(true) }}>
          Preciso pensar<span aria-hidden="true">…</span>
        </Button>
      </div>
      {thinking && (
        <Modal className="proposal-modal" onDismiss={() => setThinking(false)}
          title={<span aria-live="polite">{story.hesitation[attempt].map((line) => <span key={line}>{line}</span>)}</span>}>
          {(dismiss) => (
            <div className="decision-stage" data-step={attempt}>
              <img className="pixel peek-sprite" src="/art/espiando.png" alt="" aria-hidden="true" />
              <div className="decision-tray" aria-hidden="true" />
              {attempt > 0 && <span className="flight-trail" aria-hidden="true" />}
              <Button variant="final-button rose-button dodge-answer" style={{ gridColumn: column, gridRow: row }} onClick={dodge}>
                Tenho certeza<span aria-hidden="true">…</span>
              </Button>
              <Button variant="final-button cream-button fixed-answer" onClick={dismiss}>Não tenho certeza</Button>
            </div>
          )}
        </Modal>
      )}
    </section>
  )
}

function Celebration({ onContinue }) {
  return (
    <section className="final-scene celebration-scene">
      <Heading>{story.acceptedTitle} <span aria-hidden="true">♡</span></Heading>
      <p>{story.acceptedNote}</p>
      <div className="hug-stage">
        <Particles hearts />
        <img className="couple final-couple hug" src="/art/abraco.png" alt="Os dois avatares se abraçam" />
      </div>
      <Button variant="final-button rose-button" onClick={onContinue}>Continuar <span aria-hidden="true">♡</span></Button>
    </section>
  )
}

function Official({ onReplay }) {
  return (
    <section className="final-scene official-scene">
      <div className="official-letter">
        <Pixel name="heart-outline" className="letter-heart" />
        <Heading>{story.officialTitle} <span aria-hidden="true">♡</span></Heading>
        <p>{story.officialNote}</p>
      </div>
      <Pixel name="heart-outline" className="couple-heart" />
      <img className="couple final-couple" src="/art/casal-costas.png" alt="Os dois avatares sentados juntos, olhando o céu" />
      <Button variant="final-button dusk-button" onClick={onReplay}>Voltar ao céu <span aria-hidden="true">↺</span></Button>
    </section>
  )
}

const chapterByStage = { stars: 1, invite: 2, game: 2, victory: 3, gift: 3, proposal: 4, yes: 5, official: 5, later: 5 }

function App() {
  const [stage, setStage] = useState('cover')
  if (stage === 'cover') return <Cover onStart={() => setStage('stars')} />

  const chapter = chapterByStage[stage]

  return (
    <div className={['proposal', 'yes', 'official'].includes(stage) ? 'app final-act' : 'app'}>
      <header className="topbar">
        <div className="brand"><span className="brand-mark"><Pixel name="heart" /></span> Nosso pequeno universo</div>
        <ol className="chapter-meter" aria-label="Progresso da história">
          {chapters.map((label, index) => <li key={label} aria-current={index === chapter - 1 ? 'step' : undefined}
            className={index < chapter ? 'reached' : ''}><span className="sr-only">{label}</span></li>)}
        </ol>
      </header>
      <main className={'main stage-' + stage}>
        {stage === 'stars' && <Stars onContinue={() => setStage('invite')} />}
        {stage === 'invite' && (
          <Scene chapter={2} title={<>Um pequeno <em>desafio</em></>} decoration={<Pixel className="scene-icon" name="card" />}>
            <p className="lead">{story.invitation}</p>
            <p className="subtle">Encontre os pares nos três níveis, no seu ritmo.</p>
            <Button onClick={() => setStage('game')}>Começar o jogo <span aria-hidden="true">→</span></Button>
            {import.meta.env.DEV && <Button variant="test-skip" onClick={() => setStage('victory')}>Pular jogo (teste)</Button>}
          </Scene>
        )}
        {stage === 'game' && (
          <Scene chapter={2} title={<>Jogo da <em>memória</em></>} className="game-scene">
            <MemoryGame onWin={() => setStage('victory')} />
            {import.meta.env.DEV && <Button variant="test-skip" onClick={() => setStage('victory')}>Pular jogo (teste)</Button>}
          </Scene>
        )}
        {stage === 'victory' && (
          <Scene chapter={3} title={<>Você conseguiu<em>!</em></>} decoration={<Pixel className="scene-icon victory-icon" name="star" />}>
            <Particles />
            <p className="lead">Todos os pares se encontraram. E parece que as estrelas deixaram uma surpresa.</p>
            <Button onClick={() => setStage('gift')}>Ver a surpresa <span aria-hidden="true">→</span></Button>
          </Scene>
        )}
        {stage === 'gift' && <Gift onContinue={() => setStage('proposal')} />}
        {stage === 'proposal' && <Proposal onYes={() => setStage('yes')} onLater={() => setStage('later')} />}
        {stage === 'yes' && <Celebration onContinue={() => setStage('official')} />}
        {stage === 'official' && <Official onReplay={() => setStage('stars')} />}
        {stage === 'later' && (
          <Scene chapter={5} title={<>No seu <em>tempo.</em></>} decoration={<Pixel className="scene-icon" name="heart" />}>
            <p className="lead">{story.later}</p>
            <Button variant="secondary" onClick={() => setStage('stars')}>Voltar ao céu <span aria-hidden="true">↺</span></Button>
          </Scene>
        )}
      </main>
      <footer><Pixel name="heart" /> {story.dedication}</footer>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)

