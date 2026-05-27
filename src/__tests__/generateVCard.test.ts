import { describe, expect, it } from 'vitest'
import { generateVCard } from '../lib/generateVCard'
import type { Contact } from '../types/contact'

const minimalContact: Contact = {
  fullName: 'Jane Smith',
  phones: [],
  emails: [],
  websites: [],
  addresses: [],
}

describe('generateVCard', () => {
  it('produces valid vCard 3.0 with CRLF line endings', () => {
    const result = generateVCard(minimalContact)
    expect(result).toContain('BEGIN:VCARD\r\n')
    expect(result).toContain('VERSION:3.0\r\n')
    expect(result).toContain('END:VCARD\r\n')
  })

  it('includes FN with the full name', () => {
    const result = generateVCard(minimalContact)
    expect(result).toContain('FN:Jane Smith\r\n')
  })

  it('escapes commas in values', () => {
    const contact: Contact = { ...minimalContact, fullName: 'Smith, Jane' }
    const result = generateVCard(contact)
    expect(result).toContain('FN:Smith\\, Jane')
  })

  it('escapes semicolons in values', () => {
    const contact: Contact = { ...minimalContact, org: 'Dept; Division' }
    const result = generateVCard(contact)
    expect(result).toContain('ORG:Dept\\; Division')
  })

  it('escapes backslashes in values', () => {
    const contact: Contact = { ...minimalContact, note: 'path\\to\\thing' }
    const result = generateVCard(contact)
    expect(result).toContain('NOTE:path\\\\to\\\\thing')
  })

  it('includes TEL lines for phones', () => {
    const contact: Contact = {
      ...minimalContact,
      phones: [
        { id: '1', number: '+1234567890', type: 'mobile' },
        { id: '2', number: '+9876543210', type: 'work' },
      ],
    }
    const result = generateVCard(contact)
    expect(result).toContain('TEL;TYPE=CELL:+1234567890\r\n')
    expect(result).toContain('TEL;TYPE=WORK:+9876543210\r\n')
  })

  it('includes EMAIL lines', () => {
    const contact: Contact = {
      ...minimalContact,
      emails: [{ id: '1', address: 'jane@example.com', type: 'work' }],
    }
    const result = generateVCard(contact)
    expect(result).toContain('EMAIL;TYPE=WORK:jane@example.com\r\n')
  })

  it('normalizes URL without scheme', () => {
    const contact: Contact = {
      ...minimalContact,
      websites: [{ id: '1', url: 'example.com', type: 'personal' }],
    }
    const result = generateVCard(contact)
    expect(result).toContain('URL:https://example.com\r\n')
  })

  it('skips empty optional fields', () => {
    const result = generateVCard(minimalContact)
    expect(result).not.toContain('ORG:')
    expect(result).not.toContain('TITLE:')
    expect(result).not.toContain('NOTE:')
  })

  it('includes ADR lines for addresses', () => {
    const contact: Contact = {
      ...minimalContact,
      addresses: [
        {
          id: '1',
          street: '123 Main St',
          city: 'Springfield',
          state: 'IL',
          postalCode: '62701',
          country: 'USA',
          type: 'home',
        },
      ],
    }
    const result = generateVCard(contact)
    expect(result).toContain('ADR;TYPE=HOME:;;123 Main St;Springfield;IL;62701;USA\r\n')
  })

  it('folds lines longer than 75 characters', () => {
    const longText = 'A'.repeat(80)
    const contact: Contact = { ...minimalContact, note: longText }
    const result = generateVCard(contact)
    const lines = result.split('\r\n').filter(Boolean)

    for (const currentLine of lines) {
      expect(currentLine.length).toBeLessThanOrEqual(75)
    }
  })
})
