const headerLength = 10
const maxTagLength = 8 * 1024 * 1024

const textFields = {
  TT2: 'title', TIT2: 'title',
  TP1: 'artist', TPE1: 'artist',
  TAL: 'album', TALB: 'album',
}

function readSize(bytes, offset, length, bits = 8) {
  if (offset + length > bytes.length) return -1
  const base = 2 ** bits
  let size = 0
  for (let index = offset; index < offset + length; index++) {
    if (bytes[index] >= base) return -1
    size = size * base + bytes[index]
  }
  return size
}

function ascii(bytes, start, end) {
  return String.fromCharCode(...bytes.subarray(start, end))
}

async function readTag(src, signal) {
  // A server may ignore Range. The stream is still cancelled as soon as the tag ends.
  const response = await fetch(src, {
    headers: { Range: 'bytes=0-' + (headerLength + maxTagLength - 1) },
    signal,
  })
  if (!response.ok || !response.body) {
    void response.body?.cancel().catch(() => {})
    return null
  }

  const reader = response.body.getReader()
  let chunk = new Uint8Array(0)
  let cursor = 0

  async function fill(buffer) {
    let written = 0
    while (written < buffer.length) {
      if (cursor === chunk.length) {
        const result = await reader.read()
        if (result.done) return false
        chunk = result.value
        cursor = 0
      }
      const length = Math.min(buffer.length - written, chunk.length - cursor)
      buffer.set(chunk.subarray(cursor, cursor + length), written)
      cursor += length
      written += length
    }
    return true
  }

  try {
    const header = new Uint8Array(headerLength)
    if (!await fill(header) || ascii(header, 0, 3) !== 'ID3') return null
    const version = header[3]
    const flags = header[5]
    const length = readSize(header, 6, 4, 7)
    if (length <= 0 || length > maxTagLength || version < 2 || version > 4) return null
    if (version === 2 && (flags & 0x40)) return null // Compressed ID3v2.2 tags.
    const data = new Uint8Array(length)
    return await fill(data) ? { version, flags, data } : null
  } finally {
    void reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}

function restoreSync(bytes) {
  const result = new Uint8Array(bytes.length)
  let count = 0
  for (let index = 0; index < bytes.length; index++) {
    result[count++] = bytes[index]
    if (bytes[index] === 0xff && bytes[index + 1] === 0) index++
  }
  return result.subarray(0, count)
}

function decodeText(bytes) {
  const encoding = bytes[0]
  const data = bytes.subarray(1)
  const bigEndian = data[0] === 0xfe && data[1] === 0xff
  const decoderName = {
    0: 'iso-8859-1',
    1: bigEndian ? 'utf-16be' : 'utf-16le',
    2: 'utf-16be',
    3: 'utf-8',
  }[encoding]
  if (!decoderName) return undefined
  const value = new TextDecoder(decoderName).decode(data)
  return value.split('\0', 1)[0].trim() || undefined
}

function imageType(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)) return 'image/png'
  if (['GIF87a', 'GIF89a'].includes(ascii(bytes, 0, 6))) return 'image/gif'
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') return 'image/webp'
  if (ascii(bytes, 0, 2) === 'BM') return 'image/bmp'
  return undefined
}

function readPicture(frame, version) {
  const encoding = frame[0]
  if (encoding > 3) return null

  const typeOffset = version === 2 ? 4 : frame.indexOf(0, 1) + 1
  if (typeOffset < 2 || typeOffset >= frame.length) return null
  const formatEnd = version === 2 ? 4 : typeOffset - 1
  if (formatEnd === 4 && ascii(frame, 1, 4) === '-->') return null // A linked image is not embedded artwork.

  const unit = encoding === 1 || encoding === 2 ? 2 : 1
  let start = typeOffset + 1
  while (start + unit <= frame.length) {
    if (frame[start] === 0 && (unit === 1 || frame[start + 1] === 0)) {
      const bytes = frame.subarray(start + unit)
      const mime = imageType(bytes)
      return mime ? { front: frame[typeOffset] === 3, artwork: new Blob([bytes], { type: mime }) } : null
    }
    start += unit
  }
  return null
}

function parseTag({ version, flags, data }) {
  const metadata = { artwork: null }
  const unsynced = Boolean(flags & 0x80)
  if (version < 4 && unsynced) data = restoreSync(data)

  let cursor = 0
  if (version !== 2 && (flags & 0x40)) {
    const size = readSize(data, 0, 4, version === 4 ? 7 : 8)
    if (size < 6) return metadata
    cursor = version === 3 ? size + 4 : size
  }

  const idLength = version === 2 ? 3 : 4
  const frameHeaderLength = version === 2 ? 6 : 10
  let hasFrontCover = false
  while (cursor + frameHeaderLength <= data.length) {
    const id = ascii(data, cursor, cursor + idLength)
    if (!/^[A-Z0-9]+$/.test(id)) break
    const length = readSize(data, cursor + idLength, version === 2 ? 3 : 4, version === 4 ? 7 : 8)
    const start = cursor + frameHeaderLength
    const end = start + length
    const format = version === 2 ? 0 : data[cursor + 9]
    if (length <= 0 || end > data.length) break
    cursor = end

    const picture = id === 'PIC' || id === 'APIC'
    const field = textFields[id]
    if ((!picture && !field) || (picture && hasFrontCover)) continue
    if ((version === 3 && (format & 0xc0)) || (version === 4 && (format & 0x0c))) continue

    let frame = data.subarray(start, end)
    if (version === 4 && (unsynced || (format & 0x02))) frame = restoreSync(frame)
    if ((version === 3 && (format & 0x20)) || (version === 4 && (format & 0x40))) frame = frame.subarray(1)
    if (version === 4 && (format & 0x01)) frame = frame.subarray(4)

    if (picture) {
      const image = readPicture(frame, version)
      if (image && (!metadata.artwork || image.front)) {
        metadata.artwork = image.artwork
        hasFrontCover = image.front
      }
    } else if (!metadata[field]) {
      const value = decodeText(frame)
      if (value) metadata[field] = value
    }
  }
  return metadata
}

export async function readMp3Metadata(src, signal) {
  try {
    const tag = await readTag(src, signal)
    if (tag) return parseTag(tag)
  } catch {
    // Missing files, unreadable metadata and CORS failures fall back to configured track info.
  }
  return { artwork: null }
}

