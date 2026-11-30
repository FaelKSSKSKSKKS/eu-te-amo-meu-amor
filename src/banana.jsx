import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button, Particles, Pixel } from './ui.jsx'

const levels = [
  { name: 'Fácil', cups: 3, speed: 1, swaps: 5 },
  { name: 'Médio', cups: 6, speed: 2, swaps: 7 },
  { name: 'Difícil', cups: 9, speed: 3, swaps: 9 },
]
const introduction = 'O cachorro Jake escondeu a bananinha em um dos vasinhos. A cada erro ele dá uma pista com um latido ou uma carinha; quando você acerta, ele comemora!'
const initialMessage = 'Au! Pronta para procurar a bananinha?'
const columns = 3

function position(slot) {
  return [slot % columns, Math.floor(slot / columns)]
}

function placement(slot) {
  const [column, row] = position(slot)
  return `${column * 100}% ${row * 100}%`
}

function clue(guess, target) {
  const [column, row] = position(guess)
  const [targetColumn, targetRow] = position(target)
  if (row !== targetRow) return row < targetRow ? 'Olhe mais para baixo.' : 'Olhe mais para cima.'
  return column < targetColumn ? 'Está mais para a direita!' : 'Está mais para a esquerda!'
}

function BananaRound({ levelIndex, onContinue }) {
  const level = levels[levelIndex]
  const lastLevel = levelIndex === levels.length - 1
  const [phase, setPhase] = useState('ready')
  const [target, setTarget] = useState(0)
  const [board, setBoard] = useState(() => ({
    order: Array.from({ length: level.cups }, (_, index) => index),
    swap: null,
  }))
  const [misses, setMisses] = useState([])
  const [message, setMessage] = useState(initialMessage)
  const cups = useRef([])
  const title = useRef(null)
  const next = useRef(null)
  const duration = 900 / level.speed
  const reduced = useRef(false)
  const visible = phase === 'show' || phase === 'won'
  const mood = phase === 'won' ? 'happy' : misses.length ? 'unsure' : 'idle'

  useEffect(() => {
    if (levelIndex > 0) title.current.focus({ preventScroll: true })
  }, [levelIndex])

  function start() {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const picked = Math.floor(Math.random() * level.cups)
    setTarget(picked)
    setMessage('A bananinha está no vaso ' + (picked + 1) + '.')
    setPhase('show')
  }

  useEffect(() => {
    if (phase === 'pick') {
      cups.current[board.order[0]]?.focus({ preventScroll: true })
      return
    }
    if (phase === 'won') {
      next.current?.focus({ preventScroll: true })
      return
    }
    if (phase === 'ready') return

    const step = board.swap?.step ?? 0
    const interval = reduced.current ? 1000 : duration + 125
    const delay = phase === 'show' ? 1450 : phase === 'hiding' ? 500 : interval
    const timeout = window.setTimeout(() => {
      if (phase === 'show') {
        setPhase('hiding')
        setMessage('A bananinha está escondida. Acompanhe as trocas!')
        return
      }
      if (step === level.swaps) {
        setPhase('pick')
        setMessage('Au! Em qual vasinho está a bananinha?')
        return
      }

      const first = step === 0 ? board.order.indexOf(target) : Math.floor(Math.random() * level.cups)
      const offset = 1 + Math.floor(Math.random() * (level.cups - 1))
      const second = (first + offset) % level.cups
      const order = [...board.order]
      order[first] = board.order[second]
      order[second] = board.order[first]
      setBoard({ order, swap: { first, second, step: step + 1 } })
      setPhase('mixing')
      setMessage(`Troca ${step + 1} de ${level.swaps}. Vasos ${first + 1} e ${second + 1}.`)
    }, delay)
    return () => window.clearTimeout(timeout)
  }, [phase, board, duration, level, target])

  useLayoutEffect(() => {
    if (!board.swap || reduced.current) return
    const { first, second } = board.swap
    const animations = [[first, second, -1], [second, first, 1]].map(([from, to, direction]) => {
      const [fromColumn, fromRow] = position(from)
      const [toColumn, toRow] = position(to)
      const x = (fromColumn + toColumn) * 50
      const y = (fromRow + toRow) * 50
      const vertical = fromColumn !== toColumn
      const middle = vertical ? `${x}% calc(${y}% + ${direction * 22}px)` : `calc(${x}% + ${direction * 29}px) ${y}%`
      return cups.current[board.order[to]].animate([
        { translate: placement(from), zIndex: 1 },
        { translate: middle, zIndex: 1 },
        { translate: placement(to), zIndex: 1 },
      ], { duration, easing: 'ease-in-out' })
    })
    return () => animations.forEach((animation) => animation.cancel())
  }, [board, duration])

  function guess(cup) {
    if (phase !== 'pick' || misses.includes(cup)) return
    if (cup === target) {
      setPhase('won')
      setMessage(lastLevel ? 'Au, au! Achou a bananinha! O livro de fotos é seu. ♡' : 'Au, au! Você achou a bananinha! ♡')
      return
    }
    setMisses((previous) => [...previous, cup])
    setMessage('Au! ' + clue(board.order.indexOf(cup), board.order.indexOf(target)))
    const nextCup = board.order.find((id) => id !== cup && !misses.includes(id))
    cups.current[nextCup]?.focus({ preventScroll: true })
  }

  return (
    <>
      <h2 className="game-level" ref={title} tabIndex={-1}>
        Nível {levelIndex + 1} de {levels.length} <span>·</span> {level.name} <span>·</span> {level.cups} vasos <span>·</span> {level.speed}x
      </h2>
      <div className="jake-feedback">
        {phase === 'won' && <Particles hearts />}
        <Pixel name={'jake-' + mood} className="jake-avatar" />
        <p role="status" aria-atomic="true">{message}</p>
      </div>
      <div className="shell-board" role="group" aria-label="Vasinhos" style={{ '--rows': level.cups / columns }}>
        {board.order.map((cup, slot) => {
          const found = visible && cup === target
          const missed = misses.includes(cup)
          const moving = phase === 'mixing' && [board.swap.first, board.swap.second].includes(slot)
          return (
            <button type="button" key={cup} ref={(element) => { cups.current[cup] = element }}
              className="shell-cup" data-moving={moving} data-lifted={found || missed}
              data-found={phase === 'won' && found}
              style={{ translate: placement(slot) }}
              aria-label={'Vaso ' + (slot + 1) + (found ? ', bananinha' : missed ? ', vazio' : '')}
              disabled={phase !== 'pick' || missed} onClick={() => guess(cup)}>
              {cup === target && (visible || phase === 'hiding') && (
                <Pixel name="banana" className={phase === 'hiding' ? 'shell-banana hiding' : 'shell-banana'} />
              )}
              {missed && <span className="shell-empty" aria-hidden="true">×</span>}
              <Pixel name="vasinho" className="shell-pot" />
            </button>
          )
        })}
      </div>
      {phase === 'ready' && <Button onClick={start}>Mostrar a bananinha <span aria-hidden="true">→</span></Button>}
      {phase === 'won' && <Button ref={next} onClick={onContinue}>
        {lastLevel ? 'Abrir livro de fotos' : 'Próximo nível'} <span aria-hidden="true">→</span>
      </Button>}
    </>
  )
}

export function BananaGame({ onWin }) {
  const [level, setLevel] = useState(0)
  return (
    <>
      <p className="lead">{introduction}</p>
      <BananaRound key={level} levelIndex={level}
        onContinue={level === levels.length - 1 ? onWin : () => setLevel(level + 1)} />
    </>
  )
}
