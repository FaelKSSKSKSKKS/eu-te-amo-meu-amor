import React, { useState } from 'react'

export function Pixel({ name, className = '' }) {
  return <img className={'pixel ' + className} src={'/pixels/' + name + '.png'} alt="" aria-hidden="true" draggable="false" />
}

export function Button({ children, variant = 'primary', ...props }) {
  return <button type="button" className={'button ' + variant} {...props}>{children}</button>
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
      : <img src={photo.src} alt={photo.alt} onError={() => setFailed(true)} />
    : <div className="photo-placeholder"><Pixel name="camera" /><span>{photo.alt}</span></div>
}
