import type { Contact, PersistedState, QRSettings } from '@/types/contact'

const STORAGE_KEY = 'qr_vcard_state'
const CURRENT_VERSION = 1

function defaultContact(): Contact {
  return {
    fullName: '',
    firstName: '',
    lastName: '',
    org: '',
    title: '',
    phones: [],
    emails: [],
    websites: [],
    addresses: [],
    social: {
      linkedIn: '',
      twitter: '',
      instagram: '',
      github: '',
    },
    note: '',
  }
}

function defaultState(): PersistedState {
  return {
    version: CURRENT_VERSION,
    contact: defaultContact(),
  }
}

function isStorageAvailable(): boolean {
  try {
    const key = '__test__'
    localStorage.setItem(key, key)
    localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

function sanitizeContact(raw: unknown): Contact {
  const source = raw && typeof raw === 'object' ? (raw as Partial<Contact>) : {}
  const base = defaultContact()
  const baseSocial = base.social ?? {
    linkedIn: '',
    twitter: '',
    instagram: '',
    github: '',
  }

  return {
    fullName: typeof source.fullName === 'string' ? source.fullName : base.fullName,
    firstName: typeof source.firstName === 'string' ? source.firstName : base.firstName,
    lastName: typeof source.lastName === 'string' ? source.lastName : base.lastName,
    org: typeof source.org === 'string' ? source.org : base.org,
    title: typeof source.title === 'string' ? source.title : base.title,
    phones: Array.isArray(source.phones) ? source.phones : base.phones,
    emails: Array.isArray(source.emails) ? source.emails : base.emails,
    websites: Array.isArray(source.websites) ? source.websites : base.websites,
    addresses: Array.isArray(source.addresses) ? source.addresses : base.addresses,
    social:
      source.social && typeof source.social === 'object'
        ? {
            linkedIn:
              typeof source.social.linkedIn === 'string' ? source.social.linkedIn : baseSocial.linkedIn,
            twitter:
              typeof source.social.twitter === 'string' ? source.social.twitter : baseSocial.twitter,
            instagram:
              typeof source.social.instagram === 'string'
                ? source.social.instagram
                : baseSocial.instagram,
            github: typeof source.social.github === 'string' ? source.social.github : baseSocial.github,
          }
        : baseSocial,
    note: typeof source.note === 'string' ? source.note : base.note,
  }
}

function migrate(raw: unknown): PersistedState {
  if (raw && typeof raw === 'object') {
    const source = raw as Partial<PersistedState>
    const state: PersistedState = {
      version: CURRENT_VERSION,
      contact: sanitizeContact(source.contact),
    }

    if (
      source.lastGenerated &&
      typeof source.lastGenerated === 'object' &&
      typeof source.lastGenerated.vcard === 'string' &&
      typeof source.lastGenerated.timestamp === 'string' &&
      source.lastGenerated.settings &&
      typeof source.lastGenerated.settings === 'object' &&
      typeof source.lastGenerated.settings.size === 'number' &&
      (source.lastGenerated.settings.errorCorrection === 'M' ||
        source.lastGenerated.settings.errorCorrection === 'L')
    ) {
      state.lastGenerated = {
        vcard: source.lastGenerated.vcard,
        timestamp: source.lastGenerated.timestamp,
        settings: {
          size: source.lastGenerated.settings.size as QRSettings['size'],
          errorCorrection: source.lastGenerated.settings.errorCorrection,
        },
      }
    }

    return state
  }

  return defaultState()
}

export function loadState(): PersistedState {
  if (typeof window === 'undefined' || !isStorageAvailable()) {
    return defaultState()
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    return migrate(JSON.parse(raw) as unknown)
  } catch {
    return defaultState()
  }
}

export function saveState(state: PersistedState): void {
  if (typeof window === 'undefined' || !isStorageAvailable()) return

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota and browser storage errors
  }
}

export function saveLastGenerated(vcard: string, settings: QRSettings): void {
  const state = loadState()
  saveState({
    ...state,
    lastGenerated: {
      vcard,
      settings,
      timestamp: new Date().toISOString(),
    },
  })
}

export function clearState(): void {
  if (typeof window === 'undefined' || !isStorageAvailable()) return

  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

export { defaultContact }
