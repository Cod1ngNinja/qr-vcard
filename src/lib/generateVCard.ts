import type { Contact, QRSettings } from '@/types/contact'

function escapeValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '')
}

function foldLine(line: string): string {
  if (line.length <= 75) return line

  const chunks: string[] = []
  let index = 0
  while (index < line.length) {
    const maxLength = chunks.length === 0 ? 75 : 74
    const prefix = chunks.length === 0 ? '' : ' '
    chunks.push(`${prefix}${line.slice(index, index + maxLength)}`)
    index += maxLength
  }

  return chunks.join('\r\n')
}

function line(property: string, value: string): string {
  return foldLine(`${property}:${value}`)
}

function telType(type: string): string {
  const map: Record<string, string> = {
    mobile: 'CELL',
    work: 'WORK',
    home: 'HOME',
    main: 'VOICE',
    fax: 'FAX',
    whatsapp: 'CELL',
  }
  return map[type] ?? 'VOICE'
}

function emailType(type: string): string {
  const map: Record<string, string> = {
    personal: 'HOME',
    work: 'WORK',
    other: 'INTERNET',
  }
  return map[type] ?? 'INTERNET'
}

function normalizeUrl(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}

export function generateVCard(contact: Contact, _settings?: QRSettings): string {
  const lines: string[] = []

  lines.push('BEGIN:VCARD')
  lines.push('VERSION:3.0')
  lines.push(line('FN', escapeValue(contact.fullName.trim())))

  const lastName = escapeValue((contact.lastName ?? '').trim())
  const firstName = escapeValue((contact.firstName ?? '').trim())
  lines.push(line('N', `${lastName};${firstName};;;`))

  if (contact.org?.trim()) {
    lines.push(line('ORG', escapeValue(contact.org.trim())))
  }

  if (contact.title?.trim()) {
    lines.push(line('TITLE', escapeValue(contact.title.trim())))
  }

  for (const phone of contact.phones) {
    const number = phone.number.trim()
    if (!number) continue
    lines.push(line(`TEL;TYPE=${telType(phone.type)}`, number))
  }

  for (const email of contact.emails) {
    const address = email.address.trim()
    if (!address) continue
    lines.push(line(`EMAIL;TYPE=${emailType(email.type)}`, address))
  }

  for (const website of contact.websites) {
    const url = website.url.trim()
    if (!url) continue
    lines.push(line('URL', normalizeUrl(url)))
  }

  for (const address of contact.addresses) {
    const hasContent = [
      address.street,
      address.city,
      address.state,
      address.postalCode,
      address.country,
    ].some(value => value.trim())

    if (!hasContent) continue

    const adrType = address.type === 'home' ? 'HOME' : address.type === 'work' ? 'WORK' : 'OTHER'
    const adrValue = [
      '',
      '',
      escapeValue(address.street.trim()),
      escapeValue(address.city.trim()),
      escapeValue(address.state.trim()),
      escapeValue(address.postalCode.trim()),
      escapeValue(address.country.trim()),
    ].join(';')
    lines.push(line(`ADR;TYPE=${adrType}`, adrValue))
  }

  if (contact.social) {
    const { linkedIn, twitter, instagram, github } = contact.social

    if (linkedIn?.trim()) {
      const value = linkedIn.trim()
      const url = /^https?:\/\//i.test(value) ? value : `https://linkedin.com/in/${value}`
      lines.push(line('X-SOCIALPROFILE;type=linkedin', url))
    }

    if (twitter?.trim()) {
      const value = twitter.trim()
      const handle = value.replace(/^@/, '')
      const url = /^https?:\/\//i.test(value) ? value : `https://x.com/${handle}`
      lines.push(line('X-SOCIALPROFILE;type=twitter', url))
    }

    if (instagram?.trim()) {
      const value = instagram.trim()
      const handle = value.replace(/^@/, '')
      const url = /^https?:\/\//i.test(value) ? value : `https://instagram.com/${handle}`
      lines.push(line('X-SOCIALPROFILE;type=instagram', url))
    }

    if (github?.trim()) {
      const value = github.trim()
      const handle = value.replace(/^@/, '')
      const url = /^https?:\/\//i.test(value) ? value : `https://github.com/${handle}`
      lines.push(line('X-SOCIALPROFILE;type=github', url))
    }
  }

  if (contact.note?.trim()) {
    lines.push(line('NOTE', escapeValue(contact.note.trim())))
  }

  lines.push('END:VCARD')
  return `${lines.join('\r\n')}\r\n`
}
