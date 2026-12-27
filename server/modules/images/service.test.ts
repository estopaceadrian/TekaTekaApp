import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import sharp from 'sharp'
import { detectImage, reencodeImage } from './service.ts'

describe('reencodeImage', () => {
  it('strips EXIF GPS data from a phone-style JPEG', async () => {
    const original = await sharp({
      create: {
        width: 8,
        height: 8,
        channels: 3,
        background: { r: 20, g: 80, b: 160 },
      },
    })
      .jpeg()
      .withMetadata({
        exif: {
          IFD0: {
            Copyright: 'Tekateka test',
          },
          IFD3: {
            GPSLatitudeRef: 'N',
            GPSLatitude: '16/1 3/1 56/1',
            GPSLongitudeRef: 'E',
            GPSLongitude: '120/1 21/1 8/1',
          },
        },
      })
      .toBuffer()

    const kind = detectImage(original)
    assert.ok(kind)
    const originalMeta = await sharp(original).metadata()
    assert.ok(originalMeta.exif)

    const encoded = await reencodeImage(original, kind)
    const encodedMeta = await sharp(encoded).metadata()
    assert.equal(encodedMeta.exif, undefined)
    assert.equal(encodedMeta.format, 'jpeg')
  })
})
