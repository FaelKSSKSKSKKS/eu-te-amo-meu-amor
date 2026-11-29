import React, { useEffect, useRef, useState } from 'react'

const levels = [
  { name: 'Fácil', pairs: 3 },
  { name: 'Médio', pairs: 6 },
  { name: 'Difícil', pairs: 10 },
]

const symbols = [
  ['heart', 'Coração'], ['star', 'Estrela'], ['moon', 'Lua'], ['flower', 'Flor'],
  ['gem', 'Cristal'], ['cherry', 'Cerejas'], ['cloud', 'Nuvem'], ['leaf', 'Folha'],
  ['bell', 'Sino'], ['planet', 'Planeta'],
]

function shuffle(pairs) {
  const cards = Array.from({ length: pairs * 2 }, (_, index) => ({
    id: index, symbol: index % pairs,
  }))
  for (let index = cards.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1))
    ;[cards[index], cards[other]] = [cards[other], cards[index]]
  }
  return cards
}

function Round({ level, onComplete }) {
  const { name, pairs } = levels[level]
  const [cards] = useState(() => shuffle(pairs))
  const [open, setOpen] = useState([])
  const [matched, setMatched] = useState([])
  const [status, setStatus] = useState('')
  const title = useRef(null)
  const complete = matched.length === pairs

  useEffect(() => {
    if (level > 0) title.current.focus()
  }, [level])

  useEffect(() => {
    if (open.length < 2) return
    const timer = window.setTimeout(() => setOpen([]), 850)
    return () => window.clearTimeout(timer)
  }, [open])

  function flip(card) {
    if (complete || open.length >= 2 || matched.includes(card.symbol) || open.includes(card.id)) return
    if (open.length === 0) {
      setOpen([card.id])
      setStatus(symbols[card.symbol][1] + '. Escolha outra carta.')
      return
    }

    const first = cards.find(({ id }) => id === open[0])
    if (first.symbol === card.symbol) {
      setMatched([...matched, card.symbol])
      setOpen([])
      setStatus(matched.length + 1 === pairs ? 'Nível concluído!' : 'Você encontrou um par!')
    } else {
      setOpen([...open, card.id])
      setStatus(symbols[card.symbol][1] + '. Essas cartas são diferentes.')
    }
  }

  return (
    <>
      <h2 className="game-level" tabIndex={-1} ref={title}>Nível {level + 1} de {levels.length} <span>·</span> {name}</h2>
      <p className="game-instruction">Vire duas cartas e encontre os pares.</p>
      <div className={'deck deck-' + cards.length} role="group" aria-label={'Tabuleiro de ' + cards.length + ' cartas'}>
        {cards.map((card, index) => {
          const found = matched.includes(card.symbol)
          const revealed = found || open.includes(card.id)
          const [icon, label] = symbols[card.symbol]
          const description = revealed ? label + (found ? ', par encontrado' : '') : 'fechada'
          return (
            <button type="button" className={'memory-card' + (revealed ? ' revealed' : '') + (found ? ' matched' : '')}
              key={card.id} onClick={() => flip(card)} aria-label={'Carta ' + (index + 1) + ', ' + description}
              aria-disabled={found || open.includes(card.id) || open.length === 2}>
              <img className="pixel" src={'/pixels/' + (revealed ? icon : 'spark') + '.png'} alt="" draggable="false" />
            </button>
          )
        })}
      </div>
      <div className="game-status">
        <p>{matched.length} de {pairs} pares</p>
        <span className="sr-only" role="status">{status}</span>
      </div>
      {complete && <button type="button" className="button primary" onClick={onComplete}>
        {level === levels.length - 1 ? 'Concluir desafio' : 'Próximo nível'} <span aria-hidden="true">→</span>
      </button>}
    </>
  )
}

export function MemoryGame({ onWin }) {
  const [level, setLevel] = useState(0)
  return <Round key={level} level={level}
    onComplete={() => level === levels.length - 1 ? onWin() : setLevel(level + 1)} />
}

