import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { imageStore, type ImageStore } from './storage.ts'

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024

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

export function contentTypeForImage(imageName: string): string {
  if (imageName.endsWith('.png')) return 'image/png'
  if (imageName.endsWith('.webp')) return 'image/webp'
  return 'image/jpeg'
}

export async function reencodeImage(bytes: Buffer, kind: ImageKind): Promise<Buffer> {
  const image = sharp(bytes, { failOn: 'error' }).rotate()
  if (kind.extension === 'png') return image.png().toBuffer()
  if (kind.extension === 'webp') return image.webp().toBuffer()
  return image.jpeg({ quality: 85 }).toBuffer()
}

export function createImagesService(store: ImageStore = imageStore) {
  return {
    async save(bytes: Buffer, kind: ImageKind): Promise<string> {
      const imageName = `${randomUUID()}.${kind.extension}`
      await store.save(imageName, bytes)
      return imageName
    },

    read(imageName: string): Promise<Buffer | null> {
      return store.read(imageName)
    },

    remove(imageName: string): Promise<void> {
      return store.remove(imageName)
    },
  }
}

export type ImagesService = ReturnType<typeof createImagesService>

export const imagesService = createImagesService()
