
import React, { useEffect, useRef, useState } from 'react'
import { story } from './story.js'
import { Button, DecisionModal, Photo, Pixel } from './ui.jsx'

export function DateBook({ onContinue }) {
  const [opened, setOpened] = useState(false)
  const [page, setPage] = useState(0)
  const [direction, setDirection] = useState('next')
  const book = useRef(null)
  const { dateBook } = story
  const entry = dateBook[page]
  const lastPage = page === dateBook.length - 1

  function turn(offset) {
    if (page + offset < 0 || page + offset >= dateBook.length) return
    setDirection(offset > 0 ? 'next' : 'previous')
    setPage((current) => current + offset)
  }

  function openBook() {
    setOpened(true)
    window.setTimeout(() => book.current?.focus(), 80)
  }

  return (
    <section className={'enchiridion-stage' + (opened ? ' is-open' : '')}>
      {!opened ? (
        <>
          <p className="lead">Algumas histórias merecem ser guardadas em um lugar especial.</p>
          <button type="button" className="enchiridion-cover" onClick={openBook}
            aria-label="Abrir o livro da nossa história">
            <img src="/art/enchiridion-capa.png" alt="Capa ilustrada do livro Enchiridion" />
            <span className="cover-title">O livro da nossa aventura</span>
            <span className="cover-subtitle">Edição especial · Nós dois</span>
          </button>
          <Button onClick={openBook}>Abrir nosso livro <span aria-hidden="true">→</span></Button>
        </>
      ) : (
        <>
          <p className="book-kicker"><Pixel name="pink-star" /> REGISTROS DE UMA GRANDE AVENTURA</p>
          <div className="enchiridion-book" ref={book} tabIndex={-1} aria-label="Livro aberto da nossa história">
            <div className="book-spine" aria-hidden="true" />
            <article className={`enchiridion-page left-page page-theme-${page % 4}`} key={'left-' + page + direction}>
              <span className="page-corner">✦</span>
              <p className="page-eyebrow">CAPÍTULO {String(page + 1).padStart(2, '0')}</p>
              <div className="page-emblem"><Pixel name="elefantinho" /></div>
              <p className="page-date">{entry.date}</p>
              <h2>{entry.title}</h2>
              <div className="ornament-line"><span>✧</span></div>
              <p className="page-note">{entry.caption}</p>
              <p className="page-signature">Com amor, para sempre ♡</p>
              <span className="page-number">{page * 2 + 1}</span>
            </article>
            <article className={`enchiridion-page right-page page-theme-${page % 4}`} key={'right-' + page + direction} data-direction={direction}>
              <span className="page-corner">✦</span>
              <figure className="enchiridion-photo"><Photo photo={entry} /></figure>
              <p className="photo-caption">{entry.alt}</p>
              <div className="page-doodle" data-themed={Boolean(entry.decorations?.length)} aria-hidden="true">
                {entry.decorations?.length
                  ? entry.decorations.map((theme) => <Pixel key={theme} name={'book-' + theme} />)
                  : <><span>✧</span><span className="doodle-heart">♡</span><span>✧</span><span className="doodle-paw">🐾</span></>}
              </div>
              <span className="page-number">{page * 2 + 2}</span>
            </article>
          </div>
          <nav className="enchiridion-controls" aria-label="Navegação do livro">
            <Button variant="secondary book-arrow" onClick={() => turn(-1)} disabled={page === 0}>
              <span aria-hidden="true">←</span> Anterior
            </Button>
            <p role="status">Memória {page + 1} de {dateBook.length}</p>
            {lastPage
              ? <Button onClick={onContinue}>Próximo capítulo <span aria-hidden="true">→</span></Button>
              : <Button onClick={() => turn(1)}>Virar página <span aria-hidden="true">→</span></Button>}
          </nav>
          <button type="button" className="close-book-link" onClick={() => { setOpened(false); setPage(0) }}>
            Fechar o livro
          </button>
        </>
      )}
    </section>
  )
}

function QuizQuestion({ entry, index, total, onContinue }) {
  const [misses, setMisses] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [correct, setCorrect] = useState(false)
  const heading = useRef(null)
  const next = useRef(null)
  const lastQuestion = index === total - 1

  function answer(option) {
    // Impede selecionar novamente uma alternativa errada ou responder após acertar.
    if (correct || misses.includes(option)) return

    if (option === entry.correctAnswer) {
      setCorrect(true)
      return
    }

    setMisses((previous) =>
      previous.includes(option) ? previous : [...previous, option]
    )

    setFeedback({
      message:
        entry.wrongFeedbackByOption?.[option] ??
        entry.wrongFeedback ??
        'Eita, amor. Essa resposta se perdeu no multiverso! ♡',
      reaction:
        entry.reactionsByOption?.[option] ??
        entry.reaction ??
        'peek',
    })
  }

  useEffect(() => {
    if (index > 0) heading.current?.focus({ preventScroll: true })
  }, [index])

  useEffect(() => {
    if (correct) next.current?.focus({ preventScroll: true })
  }, [correct])

  return (
    <div className="couple-quiz">
      <p className="game-level">Pergunta {index + 1} de {total}</p>

      <h2 ref={heading} tabIndex={-1} id="quiz-question">
        {entry.question}
      </h2>

      <div className="quiz-options" role="group" aria-labelledby="quiz-question">
        {entry.options.map((option) => {
          const isMiss = misses.includes(option)
          const isCorrect = correct && option === entry.correctAnswer

          return (
            <Button
              key={option}
              variant="secondary quiz-option"
              data-result={isCorrect ? 'correct' : isMiss ? 'miss' : undefined}
              disabled={correct || isMiss}
              onClick={() => answer(option)}
            >
              {option}
              {isMiss && (
                <span className="sr-only">, resposta incorreta</span>
              )}
            </Button>
          )
        })}
      </div>

      <p className="game-status" role="status">
        {correct &&
          (lastQuestion
            ? 'Acertou as dez! Guardei uma última surpresa pra você. ♡'
            : 'Acertou! ♡')}
      </p>

      {correct && (
        <Button ref={next} onClick={onContinue}>
          {lastQuestion ? 'Ver a última surpresa' : 'Próxima pergunta'}
          <span aria-hidden="true">→</span>
        </Button>
      )}

      {feedback && (
        <DecisionModal
          title={feedback.message}
          avatarSrc={`/art/quiz-avatar-${feedback.reaction}.png`}
          onDismiss={() => setFeedback(null)}
        >
          {(dismiss) => (
            <Button
              variant="final-button cream-button retry-answer"
              onClick={dismiss}
            >
              Tentar Novamente
            </Button>
          )}
        </DecisionModal>
      )}
    </div>
  )
}

function shuffle(items) {
  const shuffled = [...items]

  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  return shuffled
}

export function CoupleQuiz({ onWin }) {
  const [index, setIndex] = useState(0)

  const [questions] = useState(() =>
    shuffle(story.quiz).map((entry) => ({
      ...entry,
      options: shuffle(entry.options),
    }))
  )

  return (
    <>
      <p className="lead">
        Será que você lembra desses detalhes da nossa história?
      </p>

      <QuizQuestion
        key={questions[index].question}
        entry={questions[index]}
        index={index}
        total={questions.length}
        onContinue={
          index === questions.length - 1
            ? onWin
            : () => setIndex(index + 1)
        }
      />
    </>
  )
}
