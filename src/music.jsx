import React, { useEffect, useRef, useState } from 'react'
import { Button } from './ui.jsx'
import { readMp3Metadata } from './music-metadata.js'
import { playlist } from './playlist.js'
import './music.css'

const fallbackCover = '/art/noite.jpg'

function timeLabel(seconds) {
  const wholeSeconds = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0
  const minutes = Math.floor(wholeSeconds / 60)
  return minutes + ':' + String(wholeSeconds % 60).padStart(2, '0')
}

function fileTitle(src) {
  const filename = src.split(/[?#]/)[0].split('/').pop().replace(/\.mp3$/i, '')
  try {
    return decodeURIComponent(filename) || 'Faixa sem título'
  } catch {
    return filename || 'Faixa sem título'
  }
}

function trackInfo(track, metadata) {
  return {
    title: track.title || metadata?.title || fileTitle(track.src),
    artist: track.artist || metadata?.artist || 'Artista desconhecido',
    album: track.album || metadata?.album,
  }
}

function TrackCover({ src, className, alt = '' }) {
  const [unavailable, setUnavailable] = useState(false)
  return <img className={className} src={unavailable ? fallbackCover : src} alt={alt}
    onError={() => setUnavailable(true)} />
}

export function MusicPlayer() {
  const audio = useRef(null)
  const dialog = useRef(null)
  const launcher = useRef(null)
  const playbackRequest = useRef(0)
  const [expanded, setExpanded] = useState(false)
  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(100)
  const [error, setError] = useState('')
  const [metadata, setMetadata] = useState({})
  const [artwork, setArtwork] = useState(null)
  const track = playlist[index]
  const source = track?.src
  const info = track && trackInfo(track, metadata[source])
  const cover = artwork && artwork.source === source ? artwork.url : fallbackCover
  const elapsed = timeLabel(currentTime)
  const total = timeLabel(duration)
  const progress = duration ? Math.min(100, Math.max(0, currentTime / duration * 100)) : 0

  useEffect(() => {
    if (playlist[0]) audio.current.src = playlist[0].src
  }, [])

  useEffect(() => {
    if (!started || !source) return
    const controller = new AbortController()
    let artworkUrl
    readMp3Metadata(source, controller.signal).then(({ artwork: image, ...details }) => {
      if (controller.signal.aborted) return
      setMetadata((previous) => ({ ...previous, [source]: details }))
      if (!image) return
      artworkUrl = URL.createObjectURL(image)
      setArtwork({ source, url: artworkUrl })
    })
    return () => {
      controller.abort()
      if (artworkUrl) URL.revokeObjectURL(artworkUrl)
    }
  }, [source, started])

  function play() {
    const media = audio.current
    const request = ++playbackRequest.current
    setError('')
    if (media.error) media.load()
    media.play().catch((failure) => {
      if (request !== playbackRequest.current || failure.name === 'AbortError') return
      setError('Não deu para tocar esta faixa. Confira o arquivo e tente de novo.')
    })
  }

  function togglePlayback() {
    const media = audio.current
    if (media.paused || media.ended) play()
    else {
      playbackRequest.current += 1
      media.pause()
    }
  }

  function selectTrack(nextIndex, restart = false) {
    const next = playlist[nextIndex]
    if (!next) return
    const media = audio.current
    if (nextIndex !== index) {
      setIndex(nextIndex)
      setCurrentTime(0)
      setDuration(0)
      if (next.src !== source) setArtwork(null)
      media.src = next.src
      media.load()
    } else if (restart) {
      media.currentTime = 0
      setCurrentTime(0)
    }
    play()
  }

  function stepTrack(offset) {
    if (!playlist.length) return
    selectTrack((index + offset + playlist.length) % playlist.length, true)
  }

  function syncTime(event) {
    setCurrentTime(event.currentTarget.currentTime)
  }

  function syncDuration(event) {
    const seconds = event.currentTarget.duration
    setDuration(Number.isFinite(seconds) && seconds > 0 ? seconds : 0)
  }

  function seek(event) {
    const seconds = Number(event.currentTarget.value)
    audio.current.currentTime = seconds
    setCurrentTime(seconds)
  }

  function syncVolume() {
    setVolume(Math.round(audio.current.volume * 100))
  }

  function changeVolume(event) {
    audio.current.volume = Number(event.currentTarget.value) / 100
    syncVolume()
  }

  function openPlayer() {
    dialog.current.showModal()
    setExpanded(true)
    setStarted(true)
  }

  function closePlayer() {
    setExpanded(false)
    launcher.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <audio ref={audio} preload="metadata"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEmptied={() => setPlaying(false)}
        onLoadedMetadata={syncDuration} onDurationChange={syncDuration} onTimeUpdate={syncTime}
        onVolumeChange={syncVolume}
        onEnded={() => stepTrack(1)}
        onError={() => {
          setPlaying(false)
          setError('Esta faixa não carregou. Você pode escolher outra na playlist.')
        }} />
      <button ref={launcher} type="button" className={started && track ? 'music-launcher music-mini' : 'music-launcher'}
        aria-label="Abrir player de música" aria-describedby={started && track ? 'music-mini-summary' : undefined}
        title={started && info ? info.title : 'Abrir player de música'} aria-haspopup="dialog" aria-expanded={expanded}
        aria-controls="music-player" onClick={openPlayer}>
        {started && track ? (
          <>
            <TrackCover key={cover} className="music-mini-cover" src={cover} />
            <span className="music-mini-copy" id="music-mini-summary">
              <strong>{info.title}</strong>
              <span className="music-mini-time">{elapsed} / {total}</span>
              <span className="music-mini-progress" aria-hidden="true">
                <span style={{ width: progress + '%' }} />
              </span>
            </span>
          </>
        ) : <span className="music-note" aria-hidden="true">♫</span>}
        {playing && <span className="music-playing-dot" aria-hidden="true" />}
      </button>
      <dialog ref={dialog} id="music-player" className="music-dialog" aria-labelledby="music-title" onClose={closePlayer}>
        <div className="music-layout">
          <header className="music-header">
            <h2 id="music-title">Nossa trilha sonora</h2>
            <Button className="button secondary music-close" onClick={() => dialog.current.close()} autoFocus>
              <span aria-hidden="true">↘</span> Minimizar
            </Button>
          </header>
          <section className="music-main" aria-label="Faixa atual">
            <div className="music-now">
              <TrackCover key={cover} className="music-cover" src={cover} alt="Capa da faixa" />
              <div className="music-track-details" aria-live="polite">
                <h3>{info?.title ?? 'Nenhuma faixa selecionada'}</h3>
                {info && <p>{info.artist}</p>}
                {info?.album && <p>{info.album}</p>}
              </div>
            </div>
            <div className="music-transport" role="group" aria-label="Controles de reprodução">
              <Button variant="secondary" aria-label="Faixa anterior" title="Faixa anterior"
                onClick={() => stepTrack(-1)} disabled={!track}><span aria-hidden="true">|◀</span></Button>
              <Button variant="primary music-play" aria-label={playing ? 'Pausar' : 'Tocar'} title={playing ? 'Pausar' : 'Tocar'}
                onClick={togglePlayback} disabled={!track}><span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span></Button>
              <Button variant="secondary" aria-label="Próxima faixa" title="Próxima faixa"
                onClick={() => stepTrack(1)} disabled={!track}><span aria-hidden="true">▶|</span></Button>
            </div>
            <div className="music-timeline">
              <span>{elapsed}</span>
              <input type="range" min="0" max={duration || 1} step="1"
                value={Math.min(Math.floor(currentTime), duration)}
                aria-label="Posição da música" aria-valuetext={elapsed + ' de ' + total}
                disabled={!duration} onChange={seek} />
              <span>{total}</span>
            </div>
            <div className="music-volume">
              <label htmlFor="music-volume">Volume</label>
              <input id="music-volume" type="range" min="0" max="100" step="1" value={volume}
                aria-valuetext={volume + '%'} disabled={!track} onChange={changeVolume} />
              <span aria-hidden="true">{volume}%</span>
            </div>
            {error && <p className="music-status" role="status">{error}</p>}
          </section>
          <section className="music-playlist" aria-labelledby="music-playlist-title">
            <h3 id="music-playlist-title">Playlist</h3>
            {playlist.length ? (
              <ol>
                {playlist.map((item, itemIndex) => {
                  const itemInfo = trackInfo(item, metadata[item.src])
                  return (
                    <li key={item.src + ':' + itemIndex}>
                      <button type="button" className="music-queue-track"
                        aria-current={index === itemIndex ? 'true' : undefined} onClick={() => selectTrack(itemIndex)}>
                        <span aria-hidden="true">{String(itemIndex + 1).padStart(2, '0')}</span>
                        <span><strong>{itemInfo.title}</strong><small>{itemInfo.artist}</small></span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            ) : <p className="music-empty">A playlist ainda está vazia.</p>}
          </section>
        </div>
      </dialog>
    </>
  )
}

