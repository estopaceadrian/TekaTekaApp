import { mkdirSync, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { IncomingMessage } from 'node:http'
import { BodyTooLargeError } from './pins.ts'

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024
const IMAGE_DIR = path.resolve('data/pin-images')

mkdirSync(IMAGE_DIR, { recursive: true })

export type ImageKind = {
  extension: 'jpg' | 'png' | 'webp'
  contentType: 'image/jpeg' | 'image/png' | 'image/webp'
}

export function detectImage(bytes: Buffer): ImageKind | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { extension: 'jpg', contentType: 'image/jpeg' }
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { extension: 'png', contentType: 'image/png' }
  }
  if (
    bytes.length >= 12 &&
    bytes.toString('ascii', 0, 4) === 'RIFF' &&
    bytes.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { extension: 'webp', contentType: 'image/webp' }
  }
  return null
}

export function readImageBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const declared = Number(req.headers['content-length'])
    if (Number.isFinite(declared) && declared > MAX_IMAGE_BYTES) {
      req.resume()
      reject(new BodyTooLargeError('Image is too large.'))
      return
    }

    const chunks: Buffer[] = []
    let size = 0
    let settled = false

    const fail = (error: Error) => {
      if (settled) return
      settled = true
      reject(error)
    }

    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > MAX_IMAGE_BYTES) {
        req.destroy()
        fail(new BodyTooLargeError('Image is too large.'))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (settled) return
      settled = true
      resolve(Buffer.concat(chunks))
    })
    req.on('error', (error) => {
      fail(error)
    })
  })
}

export function savePinImage(pinId: string, bytes: Buffer, kind: ImageKind): string {
  const imageName = `${pinId}.${kind.extension}`
  writeFileSync(path.join(IMAGE_DIR, imageName), bytes)
  return imageName
}

export function imageFilePath(imageName: string): string | null {
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(imageName)) return null
  return path.join(IMAGE_DIR, imageName)
}

export async function readPinImage(imageName: string): Promise<Buffer | null> {
  const filePath = imageFilePath(imageName)
  if (!filePath) return null
  try {
    return await readFile(filePath)
  } catch {
    return null
  }
}

export function contentTypeForImage(imageName: string): string {
  if (imageName.endsWith('.png')) return 'image/png'
  if (imageName.endsWith('.webp')) return 'image/webp'
  return 'image/jpeg'
}
