import React, { useEffect, useRef, useState } from 'react'
import { story } from './story.js'
import { Button, Photo, Pixel } from './ui.jsx'

export function DateBook({ onContinue }) {
  const [page, setPage] = useState(0)
  const [direction, setDirection] = useState('next')
  const { dateBook } = story
  const entry = dateBook[page]
  const lastPage = page === dateBook.length - 1

  function turn(offset) {
    if (page + offset < 0 || page + offset >= dateBook.length) return
    setDirection(offset > 0 ? 'next' : 'previous')
    setPage(page + offset)
  }

  return (
    <>
      <p className="lead">Algumas datas que eu quero guardar com você.</p>
      <div className="date-book">
        <article className="book-page" key={page} data-direction={direction}>
          <figure className="book-photo"><Photo photo={entry} /></figure>
          <div className="book-copy">
            <Pixel name="pink-star" />
            <p className="book-date">{entry.date}</p>
            <h2>{entry.title}</h2>
            <p>{entry.caption}</p>
          </div>
        </article>
      </div>
      <nav className="book-controls" aria-label="Páginas do livro de fotos">
        <Button variant="secondary book-arrow" onClick={() => turn(-1)} aria-disabled={page === 0}>
          <span aria-hidden="true">←</span> Anterior
        </Button>
        <p role="status" aria-atomic="true"><span className="sr-only">Página </span>{page + 1} de {dateBook.length}<span className="sr-only">. {entry.title}</span></p>
        <Button variant="secondary book-arrow" onClick={() => turn(1)} aria-disabled={lastPage}>
          Próxima <span aria-hidden="true">→</span>
        </Button>
      </nav>
      {lastPage && <Button onClick={onContinue}>Ir para a Fase 3 <span aria-hidden="true">→</span></Button>}
    </>
  )
}

function QuizQuestion({ entry, index, total, onContinue }) {
  const [misses, setMisses] = useState([])
  const [correct, setCorrect] = useState(false)
  const heading = useRef(null)
  const next = useRef(null)
  const lastQuestion = index === total - 1

  useEffect(() => {
    if (index > 0) heading.current.focus({ preventScroll: true })
  }, [index])

  useEffect(() => {
    if (correct) next.current.focus({ preventScroll: true })
  }, [correct])

  return (
    <div className="couple-quiz">
      <p className="game-level">Pergunta {index + 1} de {total}</p>
      <h2 ref={heading} tabIndex={-1} id="quiz-question">{entry.question}</h2>
      <div className="quiz-options" role="group" aria-labelledby="quiz-question">
        {entry.options.map((option, choice) => (
          <Button key={choice} variant="secondary quiz-option"
            data-result={correct && choice === entry.correct ? 'correct' : misses.includes(choice) ? 'miss' : undefined}
            aria-disabled={correct || misses.includes(choice)}
            onClick={() => {
              if (correct || misses.includes(choice)) return
              if (choice === entry.correct) setCorrect(true)
              else setMisses((previous) => [...previous, choice])
            }}>
            {option}
            {misses.includes(choice) && <span className="sr-only">, resposta incorreta</span>}
          </Button>
        ))}
      </div>
      <p className="game-status" role="status">
        {correct ? (lastQuestion ? 'Acertou as dez! Guardei uma última surpresa pra você. ♡' : 'Acertou! ♡') :
          misses.length > 0 ? (misses.length % 2 ? 'Quase, meu amor. Tenta mais uma vez. ♡' : 'Você está chegando perto! ♡') : ''}
      </p>
      {correct && <Button ref={next} onClick={onContinue}>
        {lastQuestion ? 'Ver a última surpresa' : 'Próxima pergunta'} <span aria-hidden="true">→</span>
      </Button>}
    </div>
  )
}

export function CoupleQuiz({ onWin }) {
  const [index, setIndex] = useState(0)
  const { quiz } = story
  return (
    <>
      <p className="lead">Será que você lembra desses detalhes da nossa história?</p>
      <QuizQuestion key={index} entry={quiz[index]} index={index} total={quiz.length}
        onContinue={index === quiz.length - 1 ? onWin : () => setIndex(index + 1)} />
    </>
  )
}
