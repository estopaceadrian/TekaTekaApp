import { mkdirSync, writeFileSync } from 'node:fs'
import { readFile, unlink } from 'node:fs/promises'
import path from 'node:path'

export type ImageStore = {
  save(name: string, bytes: Buffer): Promise<void>
  read(name: string): Promise<Buffer | null>
  remove(name: string): Promise<void>
}

const IMAGE_DIR = path.resolve('data/pin-images')

function safeImageName(name: string): string | null {
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(name)) return null
  return name
}

export function createDiskImageStore(directory = IMAGE_DIR): ImageStore {
  mkdirSync(directory, { recursive: true })

  return {
    async save(name, bytes) {
      const safeName = safeImageName(name)
      if (!safeName) throw new Error('Image name is invalid.')
      writeFileSync(path.join(directory, safeName), bytes)
    },

    async read(name) {
      const safeName = safeImageName(name)
      if (!safeName) return null
      try {
        return await readFile(path.join(directory, safeName))
      } catch {
        return null
      }
    },

    async remove(name) {
      const safeName = safeImageName(name)
      if (!safeName) return
      try {
        await unlink(path.join(directory, safeName))
      } catch {
        // Missing files are already gone.
      }
    },
  }
}

export const imageStore = createDiskImageStore()
