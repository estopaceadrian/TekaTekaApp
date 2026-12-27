import type { IncomingMessage, ServerResponse } from 'node:http'
import {
  BodyTooLargeError,
  allowCors,
  handleOptions,
  readBody,
  sendJson,
} from '../../core/http.ts'
import { pinsService, type PinsService } from '../pins/index.ts'
import {
  MAX_IMAGE_BYTES,
  contentTypeForImage,
  detectImage,
  imagesService,
  type ImagesService,
} from './service.ts'

export async function handlePinImageUpload(
  req: IncomingMessage,
  res: ServerResponse,
  pinId: string,
  pins: PinsService = pinsService,
  images: ImagesService = imagesService,
) {
  if (handleOptions(req, res)) return

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Use POST to add a pin image.' })
    return
  }

  if (!pins.get(pinId)) {
    sendJson(res, 404, { error: 'Pin not found.' })
    return
  }

  let bytes: Buffer
  try {
    bytes = await readBody(req, MAX_IMAGE_BYTES, 'Image is too large.')
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      sendJson(res, 413, { error: error.message })
      return
    }
    throw error
  }

  const kind = detectImage(bytes)
  if (!kind) {
    sendJson(res, 400, { error: 'Use a JPEG, PNG, or WebP image.' })
    return
  }

  const imageName = await images.save(pinId, bytes, kind)
  const pin = pins.attachImage(pinId, imageName)
  if (!pin) {
    sendJson(res, 404, { error: 'Pin not found.' })
    return
  }

  sendJson(res, 200, pin)
}

export async function handlePinImageRead(
  req: IncomingMessage,
  res: ServerResponse,
  imageName: string,
  images: ImagesService = imagesService,
) {
  if (handleOptions(req, res)) return

  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Use GET to load a pin image.' })
    return
  }

  const bytes = await images.read(imageName)
  if (!bytes) {
    sendJson(res, 404, { error: 'Image not found.' })
    return
  }

  res.statusCode = 200
  allowCors(res)
  res.setHeader('Content-Type', contentTypeForImage(imageName))
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  res.end(bytes)
}
