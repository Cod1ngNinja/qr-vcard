import QRCode from 'qrcode'
import type { QRSettings } from '@/types/contact'

export interface QRResult {
  dataUrl: string
  usedFallback: boolean
  errorCorrection: 'M' | 'L'
}

async function generate(
  text: string,
  size: number,
  errorCorrection: 'M' | 'L'
): Promise<string> {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: errorCorrection,
    width: size,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  })
}

export async function generateQRDataUrl(
  vcardText: string,
  settings: QRSettings
): Promise<QRResult> {
  try {
    const dataUrl = await generate(vcardText, settings.size, 'M')
    return { dataUrl, usedFallback: false, errorCorrection: 'M' }
  } catch {
    try {
      const dataUrl = await generate(vcardText, settings.size, 'L')
      return { dataUrl, usedFallback: true, errorCorrection: 'L' }
    } catch (error) {
      throw new Error(
        `QR generation failed: ${error instanceof Error ? error.message : String(error)}`
      )
    }
  }
}

export async function generateQRSvgString(
  vcardText: string,
  settings: QRSettings
): Promise<{ svg: string; usedFallback: boolean }> {
  const levels: Array<'M' | 'L'> = ['M', 'L']
  let lastError: unknown

  for (const level of levels) {
    try {
      const svg = await QRCode.toString(vcardText, {
        type: 'svg',
        errorCorrectionLevel: level,
        width: settings.size,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
      })
      return { svg, usedFallback: level === 'L' }
    } catch (error) {
      lastError = error
    }
  }

  throw new Error(
    `SVG QR generation failed: ${lastError instanceof Error ? lastError.message : String(lastError)}`
  )
}
