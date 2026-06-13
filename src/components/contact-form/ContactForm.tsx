import { useEffect, useRef } from 'react'
import { Controller, type Control, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FileText, Globe, Mail, MapPin, Phone, Share2, Trash2, User } from 'lucide-react'
import { z } from 'zod'
import { Input } from '@/components/ui/input'
import { SectionCard, type SectionCardHandle } from '@/components/ui/section-card'
import { FieldRow } from '@/components/ui/field-row'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { DynamicFieldArray } from './DynamicFieldArray'
import type { AddressType, Contact, EmailType, PhoneType, WebsiteType } from '@/types/contact'

const phoneSchema = z.object({
  id: z.string(),
  number: z.string(),
  type: z.enum(['mobile', 'work', 'home', 'main', 'fax', 'whatsapp']),
})

const emailSchema = z.object({
  id: z.string(),
  address: z.string(),
  type: z.enum(['work', 'personal', 'other']),
})

const websiteSchema = z.object({
  id: z.string(),
  url: z.string(),
  type: z.enum(['company', 'personal', 'portfolio', 'other']),
})

const addressSchema = z.object({
  id: z.string(),
  street: z.string(),
  city: z.string(),
  state: z.string(),
  postalCode: z.string(),
  country: z.string(),
  type: z.enum(['home', 'work', 'other']),
})

const contactSchema = z.object({
  fullName: z.string().min(1, 'Name is required'),
  firstName: z.string().default(''),
  lastName: z.string().default(''),
  org: z.string().default(''),
  title: z.string().default(''),
  phones: z.array(phoneSchema).default([]),
  emails: z.array(emailSchema).default([]),
  websites: z.array(websiteSchema).default([]),
  addresses: z.array(addressSchema).default([]),
  social: z
    .object({
      linkedIn: z.string().default(''),
      twitter: z.string().default(''),
      instagram: z.string().default(''),
      github: z.string().default(''),
    })
    .default({
      linkedIn: '',
      twitter: '',
      instagram: '',
      github: '',
    }),
  note: z.string().default(''),
})

type ContactFormValues = z.infer<typeof contactSchema>

interface ContactFormProps {
  initialValues?: Partial<Contact>
  onGenerate: (contact: Contact) => void
  onChange: (contact: Contact) => void
}

function newId() {
  return Math.random().toString(36).slice(2)
}

function toContact(values: ContactFormValues): Contact {
  return {
    fullName: values.fullName.trim(),
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    org: values.org.trim(),
    title: values.title.trim(),
    phones: values.phones.map(phone => ({ ...phone, number: phone.number.trim() })),
    emails: values.emails.map(email => ({ ...email, address: email.address.trim() })),
    websites: values.websites.map(website => ({ ...website, url: website.url.trim() })),
    addresses: values.addresses.map(address => ({
      ...address,
      street: address.street.trim(),
      city: address.city.trim(),
      state: address.state.trim(),
      postalCode: address.postalCode.trim(),
      country: address.country.trim(),
    })),
    social: {
      linkedIn: values.social.linkedIn.trim(),
      twitter: values.social.twitter.trim(),
      instagram: values.social.instagram.trim(),
      github: values.social.github.trim(),
    },
    note: values.note.trim(),
  }
}

function toDefaultValues(initialValues?: Partial<Contact>): ContactFormValues {
  return {
    fullName: initialValues?.fullName ?? '',
    firstName: initialValues?.firstName ?? '',
    lastName: initialValues?.lastName ?? '',
    org: initialValues?.org ?? '',
    title: initialValues?.title ?? '',
    phones:
      initialValues?.phones && initialValues.phones.length > 0
        ? initialValues.phones
        : [{ id: newId(), number: '', type: 'mobile' as PhoneType }],
    emails:
      initialValues?.emails && initialValues.emails.length > 0
        ? initialValues.emails
        : [{ id: newId(), address: '', type: 'work' as EmailType }],
    websites:
      initialValues?.websites && initialValues.websites.length > 0
        ? initialValues.websites
        : [{ id: newId(), url: '', type: 'company' as WebsiteType }],
    addresses:
      initialValues?.addresses && initialValues.addresses.length > 0
        ? initialValues.addresses
        : [
            {
              id: newId(),
              street: '',
              city: '',
              state: '',
              postalCode: '',
              country: '',
              type: 'work' as AddressType,
            },
          ],
    social: {
      linkedIn: initialValues?.social?.linkedIn ?? '',
      twitter: initialValues?.social?.twitter ?? '',
      instagram: initialValues?.social?.instagram ?? '',
      github: initialValues?.social?.github ?? '',
    },
    note: initialValues?.note ?? '',
  }
}

export function ContactForm({ initialValues, onGenerate, onChange }: ContactFormProps) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: toDefaultValues(initialValues),
  })

  // track last auto-filled value
  const autoFullNameRef = useRef('')

  // Use useWatch to reliably observe firstName, lastName and fullName
  const [watchedFirst, watchedLast, watchedFull] = useWatch({ control, name: ['firstName', 'lastName', 'fullName'] }) as [string, string, string]

  useEffect(() => {
    const f = (watchedFirst ?? '').toString().trim()
    const l = (watchedLast ?? '').toString().trim()
    const derived = [f, l].filter(Boolean).join(' ').trim()

    if (!derived) {
      // clear when no names present
      setValue('fullName', '')
      autoFullNameRef.current = ''
      return
    }

    const currentFull = (watchedFull ?? '').toString()
    if (!currentFull || currentFull === autoFullNameRef.current) {
      setValue('fullName', derived, { shouldValidate: false, shouldDirty: true, shouldTouch: false })
      autoFullNameRef.current = derived
    }
  }, [watchedFirst, watchedLast, watchedFull, setValue])

  // Debounced onChange for parent persistence using useWatch for the whole form
  const allValues = useWatch({ control }) as ContactFormValues
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        onChange(toContact(allValues))
      } catch (e) {
        // ignore
      }
    }, 250)

    return () => window.clearTimeout(t)
  }, [allValues, onChange])

  // Refs to each section so we can open/focus them when user tabs out
  const identityRef = useRef<SectionCardHandle | null>(null)
  const phonesRef = useRef<SectionCardHandle | null>(null)
  const emailsRef = useRef<SectionCardHandle | null>(null)
  const websitesRef = useRef<SectionCardHandle | null>(null)
  const addressesRef = useRef<SectionCardHandle | null>(null)
  const socialRef = useRef<SectionCardHandle | null>(null)
  const notesRef = useRef<SectionCardHandle | null>(null)

  function onSubmit(values: ContactFormValues) {
    onGenerate(toContact(values))
  }

  return (
    <form
      id="contact-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-3"
      aria-label="Contact information form"
    >
      <SectionCard
        ref={identityRef}
        title="Identity"
        icon={<User className="h-4 w-4" />}
        defaultOpen
        onTabOut={() => {
          phonesRef.current?.openAndFocus()
        }}
      >
        {/* fullName is derived from firstName + lastName and kept as a hidden field for validation/payload */}
        <input aria-hidden="true" type="hidden" {...register('fullName')} />

        <div className="grid grid-cols-2 gap-3">
          <FieldRow label="First Name">
            <Input placeholder="Jane" {...register('firstName')} maxLength={99} />
          </FieldRow>
          <FieldRow label="Last Name">
            <Input placeholder="Smith" {...register('lastName')} maxLength={99} />
          </FieldRow>
        </div>

        <FieldRow label="Full Name" required error={errors.fullName?.message}>
          {/* show derived full name as a non-editable display so users understand it's derived */}
          <div
            className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100"
            aria-live="polite"
            aria-atomic="true"
          >
            {watch('fullName') || <span className="text-gray-400">(derived from first and last name)</span>}
          </div>
        </FieldRow>
        <FieldRow label="Company / Organization">
          <Input placeholder="Acme Corp" {...register('org')} maxLength={99} />
        </FieldRow>
        <FieldRow label="Job Title">
          <Input placeholder="Software Engineer" {...register('title')} maxLength={99} />
        </FieldRow>
      </SectionCard>

      <SectionCard
        ref={phonesRef}
        title="Phone Numbers"
        icon={<Phone className="h-4 w-4" />}
        onTabOut={() => {
          emailsRef.current?.openAndFocus()
        }}
      >
        <DynamicFieldArray
          control={control}
          name="phones"
          addLabel="Add phone"
          itemDefault={{ id: newId(), number: '', type: 'mobile' as PhoneType }}
          renderItem={({ index, remove, totalCount }) => (
            <div className="flex items-start gap-2">
              <div className="flex-1">
                <Input
                  placeholder="Phone number"
                  type="tel"
                  aria-label={`Phone number ${index + 1}`}
                  inputMode="tel"
                  maxLength={99}
                  {...register(`phones.${index}.number`)}
                />
              </div>
              <div className="w-32 flex-shrink-0">
                <SelectWrapper
                  control={control}
                  name={`phones.${index}.type`}
                  options={[
                    { value: 'mobile', label: 'Mobile' },
                    { value: 'work', label: 'Work' },
                    { value: 'home', label: 'Home' },
                    { value: 'main', label: 'Main' },
                    { value: 'fax', label: 'Fax' },
                    { value: 'whatsapp', label: 'WhatsApp' },
                  ]}
                  placeholder="Type"
                />
              </div>
              {totalCount > 0 ? (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Remove phone ${index + 1}`}
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          )}
        />
      </SectionCard>

      <SectionCard
        ref={emailsRef}
        title="Emails"
        icon={<Mail className="h-4 w-4" />}
        onTabOut={() => {
          websitesRef.current?.open()
          websitesRef.current?.focusFirst()
        }}
      >
        <DynamicFieldArray
          control={control}
          name="emails"
          addLabel="Add email"
          itemDefault={{ id: newId(), address: '', type: 'personal' as EmailType }}
          renderItem={({ index, remove, totalCount }) => (
            <div className="flex items-start gap-2">
              <div className="flex-1">
                <Input
                  placeholder="jane@example.com"
                  type="email"
                  aria-label={`Email address ${index + 1}`}
                  maxLength={99}
                  {...register(`emails.${index}.address`)}
                />
              </div>
              <div className="w-32 flex-shrink-0">
                <SelectWrapper
                  control={control}
                  name={`emails.${index}.type`}
                  options={[
                      { value: 'work', label: 'Work' },
                    { value: 'personal', label: 'Personal' },
                    { value: 'other', label: 'Other' },
                  ]}
                  placeholder="Type"
                />
              </div>
              {totalCount > 0 ? (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Remove email ${index + 1}`}
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          )}
        />
      </SectionCard>

      <SectionCard
        ref={websitesRef}
        title="Websites"
        icon={<Globe className="h-4 w-4" />}
        onTabOut={() => {
          addressesRef.current?.openAndFocus()
        }}
      >
        <DynamicFieldArray
          control={control}
          name="websites"
          addLabel="Add website"
          itemDefault={{ id: newId(), url: '', type: 'personal' as WebsiteType }}
          renderItem={({ index, remove, totalCount }) => (
            <div className="flex items-start gap-2">
              <div className="flex-1">
                <Input
                  placeholder="https://example.com"
                  type="url"
                  aria-label={`Website URL ${index + 1}`}
                  maxLength={99}
                  {...register(`websites.${index}.url`)}
                />
              </div>
              <div className="w-32 flex-shrink-0">
                <SelectWrapper
                  control={control}
                  name={`websites.${index}.type`}
                  options={[
                      { value: 'company', label: 'Company' },
                    { value: 'personal', label: 'Personal' },
                    { value: 'portfolio', label: 'Portfolio' },
                    { value: 'other', label: 'Other' },
                  ]}
                  placeholder="Type"
                />
              </div>
              {totalCount > 0 ? (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Remove website ${index + 1}`}
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          )}
        />
      </SectionCard>

      <SectionCard
        ref={addressesRef}
        title="Addresses"
        icon={<MapPin className="h-4 w-4" />}
        onTabOut={() => {
          socialRef.current?.openAndFocus()
        }}
      >
        <DynamicFieldArray
          control={control}
          name="addresses"
          addLabel="Add address"
          itemDefault={{
            id: newId(),
            street: '',
            city: '',
            state: '',
            postalCode: '',
            country: '',
            type: 'home' as AddressType,
          }}
          renderItem={({ index, remove, totalCount }) => (
            <div className="space-y-2 rounded-lg border border-gray-100 bg-gray-50 p-3 dark:border-gray-700/50 dark:bg-gray-800/50">
              <div className="mb-1 flex items-center justify-between">
                <div className="w-32">
                  <SelectWrapper
                    control={control}
                    name={`addresses.${index}.type`}
                    options={[
                        { value: 'work', label: 'Work' },
                      { value: 'home', label: 'Home' },
                      { value: 'other', label: 'Other' },
                    ]}
                    placeholder="Type"
                  />
                </div>
                {totalCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    aria-label={`Remove address ${index + 1}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
              <Input
                placeholder="Street"
                aria-label={`Street for address ${index + 1}`}
                maxLength={99}
                {...register(`addresses.${index}.street`)}
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="City"
                  aria-label={`City for address ${index + 1}`}
                  maxLength={99}
                  {...register(`addresses.${index}.city`)}
                />
                <Input
                  placeholder="State / Province"
                  aria-label={`State for address ${index + 1}`}
                  maxLength={99}
                  {...register(`addresses.${index}.state`)}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Postal Code"
                  aria-label={`Postal code for address ${index + 1}`}
                  maxLength={99}
                  {...register(`addresses.${index}.postalCode`)}
                />
                <Input
                  placeholder="Country"
                  aria-label={`Country for address ${index + 1}`}
                  maxLength={99}
                  {...register(`addresses.${index}.country`)}
                />
              </div>
            </div>
          )}
        />
      </SectionCard>

      <SectionCard
        ref={socialRef}
        title="Social Profiles"
        icon={<Share2 className="h-4 w-4" />}
        onTabOut={() => {
          notesRef.current?.open()
          notesRef.current?.focusFirst()
        }}
      >
        <FieldRow label="LinkedIn">
        <Input placeholder="linkedin.com/in/username or username" maxLength={99} {...register('social.linkedIn')} />
        </FieldRow>
        <FieldRow label="X / Twitter">
        <Input placeholder="@username or x.com/username" maxLength={99} {...register('social.twitter')} />
        </FieldRow>
        <FieldRow label="Instagram">
        <Input placeholder="@username or instagram.com/username" maxLength={99} {...register('social.instagram')} />
        </FieldRow>
        <FieldRow label="GitHub">
        <Input placeholder="@username or github.com/username" maxLength={99} {...register('social.github')} />
        </FieldRow>
      </SectionCard>

      <SectionCard ref={notesRef} title="Notes" icon={<FileText className="h-4 w-4" />}>
        <FieldRow label="Notes">
          <Textarea placeholder="Add any additional notes..." rows={4} maxLength={99} {...register('note')} />
        </FieldRow>
      </SectionCard>
    </form>
  )
}

type SelectFieldName =
  | `phones.${number}.type`
  | `emails.${number}.type`
  | `websites.${number}.type`
  | `addresses.${number}.type`

interface SelectWrapperProps {
  control: Control<ContactFormValues>
  name: SelectFieldName
  options: { value: string; label: string }[]
  placeholder?: string
}

function SelectWrapper({ control, name, options, placeholder }: SelectWrapperProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Select value={field.value} onValueChange={value => field.onChange(value)}>
          <SelectTrigger aria-label={placeholder}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
  )
}
