import React, { useEffect, useId, useRef, useState } from 'react'

export function Pixel({ name, className = '' }) {
  return <img className={'pixel ' + className} src={'/pixels/' + name + '.png'} alt="" aria-hidden="true" draggable="false" />
}

export function Button({ children, variant = 'primary', ...props }) {
  return <button type="button" className={'button ' + variant} {...props}>{children}</button>
}

export function Modal({ title, onDismiss, children, className = '' }) {
  const ref = useRef(null)
  const opener = useRef(null)
  const titleId = useId()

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
    <dialog ref={ref} className={'modal ' + className} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); dismiss() }}>
      <Button variant="close" onClick={dismiss} aria-label="Fechar janela" autoFocus>×</Button>
      <h2 id={titleId}>{title}</h2>
      {typeof children === 'function' ? children(dismiss) : children}
    </dialog>
  )
}

export function DecisionModal({ title, onDismiss, step = 0, avatarSrc = '/art/espiando.png', children }) {
  return (
    <Modal className="proposal-modal" title={title} onDismiss={onDismiss}>
      {(dismiss) => (
        <div className="decision-stage" data-step={step}>
          <img className="pixel peek-sprite" src={avatarSrc} alt="" aria-hidden="true" />
          <div className="decision-tray" aria-hidden="true" />
          {step > 0 && <span className="flight-trail" aria-hidden="true" />}
          {children(dismiss)}
        </div>
      )}
    </Modal>
  )
}

export function Particles({ hearts = false }) {
  return <div className="particles" aria-hidden="true">
    {Array.from({ length: 22 }, (_, index) => (
      <span key={index} style={{ '--left': ((index * 53 + 19) % 100) + '%', '--delay': (index % 7) * .13 + 's', '--drift': ((index % 5) - 2) * 35 + 'px' }}>
        <Pixel name={hearts && index % 2 ? 'heart' : 'star'} className={'particle particle-' + index % 3} />
      </span>
    ))}
  </div>
}

export function Photo({ photo }) {
  const [failed, setFailed] = useState(false)
  const isVideo = /\.mp4(?:$|\?)/i.test(photo.src || '')
  return photo.src && !failed
    ? isVideo
      ? <video src={photo.src} aria-label={photo.alt} autoPlay loop muted playsInline preload="auto" onError={() => setFailed(true)} />
      : <img className={/\.gif(?:$|\?)/i.test(photo.src || '') ? 'animated-photo' : undefined} src={photo.src} alt={photo.alt} onError={() => setFailed(true)} />
    : <div className="photo-placeholder"><Pixel name="camera" /><span>{photo.alt}</span></div>
}
