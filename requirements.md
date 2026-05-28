vCard QR Generator — Product Requirements Document (PRD)

1. Product Goal

Build a single-page, mobile-friendly web application hosted on GitHub Pages that allows users to:

1. Enter contact information through a modern form UI.
2. Generate a vCard 3.0 QR code.
3. Allow others to scan and directly import contact information into their phone contacts.
4. Download the QR as:
    * PNG
    * SVG
5. Keep everything on the same page with no navigation.

Core Principles

* Fast
* Mobile-first
* No backend
* Privacy-first
* Minimal friction
* Professional UI
* Reliable QR scanning

⸻

2. Scope

In Scope (v1)

Contact Form

Dynamic form supporting:

- Default: show one empty entry by default for phones, emails, websites, and addresses when no saved values exist.

Required

* Full Name (required) — derived from First Name + Last Name (see behavior below)

Identity

* First Name
* Last Name
* Company / Organization
* Job Title

Phone Numbers (Multiple)

User can add unlimited entries.

Fields:

* Number
* Type dropdown:
    * Mobile
    * Work
    * Home
    * Main
    * Fax
    * WhatsApp

Button:
+ Add phone

⸻

Emails (Multiple)

Fields:

* Email
* Type:
    * Personal
    * Work
    * Other

Button:
+ Add email

⸻

Websites (Multiple)

Fields:

* URL
* Type:
    * Personal
    * Company
    * Portfolio
    * Other

Button:
+ Add website

⸻

Addresses (Multiple)

Fields:

* Street
* City
* State
* Postal Code
* Country
* Type:
    * Home
    * Work
    * Other

Button:
+ Add address

⸻

Social Profiles

Separate fields:

* LinkedIn
* X/Twitter
* Instagram
* GitHub

Implementation:
Stored using vCard URL entries with labels.

⸻

Notes

Multiline textarea.

⸻

QR Generation

Button:
Generate QR

Behavior:

* Generates QR inline.
* No navigation.
* No page reload.
* Scroll to QR section on mobile.

⸻

QR Output

Preview section displays:

1. QR Preview
2. Download PNG
3. Download SVG
4. Native share button (mobile where supported)

Note: "Copy vCard text" was moved out of the QR preview area — it is available in a separate "Show vCard" section beneath the Generate QR button. That section reveals the generated vCard text and provides a Copy button and plain-text view for manual inspection.

⸻

QR Size Options

Simple selector:

* Small (512px)
* Medium (1024px) default
* Large (2048px)

Purpose:
High-quality print output.

⸻

Auto QR Reliability

Use industry-standard QR defaults:

Error Correction

M (Medium)

Why:
Best balance between:

* scan reliability
* data density
* large vCard payloads

Auto fallback

If payload too large:

M → L automatically

User sees subtle message:

QR optimized for scan compatibility

⸻

Persistence

Use localStorage.

Behavior:

* Form auto-saves on change.
* Reload restores values.
* QR restores if generated previously.

⸻

Clear Button

Button:
Clear All

Behavior:
Removes:

* form data
* generated QR
* localStorage

Confirmation modal:

Clear all entered data?

Actions:

* Cancel
* Clear

⸻

Theme

Auto dark mode.

Behavior:
Uses:

prefers-color-scheme

No manual toggle in v1.

⸻

3. Out of Scope (v1)

Not included:

* Backend
* Authentication
* Accounts
* Cloud storage
* Analytics
* Shareable URLs
* Contact photo embedding
* QR logo customization
* QR color customization
* Batch QR generation
* CSV import/export

⸻

4. Technical Architecture

Hosting

GitHub Pages

Static deployment only.

Requirements:

* No server
* No APIs
* No DB

Everything client-side.

⸻

Recommended Stack

Framework

React + Vite + TypeScript

Reason:

* Fast
* Modern
* Easy deployment
* Strong maintainability

⸻

Styling

Tailwind CSS

Reason:

* Responsive
* Fast UI iteration
* Industry standard

⸻

Component System

shadcn/ui

Used for:

* inputs
* buttons
* dialogs
* dropdowns
* cards
* toast notifications

Reason:
Professional UI without heavy framework overhead.

⸻

Form Management

react-hook-form

Reason:
Best-in-class performance for dynamic forms.

⸻

Validation

zod

Validation rules:

Only:

Required

* Full Name

No strict validation for:

* email
* phone
* URLs

(per your requirement)

Still:
trim whitespace automatically.

⸻

QR Generation

Use:

qrcode

Capabilities:

* Canvas PNG generation
* SVG generation
* Download support

⸻

Icons

lucide-react

Minimal and modern.

⸻

State

React local state.

No Redux/Zustand needed.

⸻

5. UX Specification

Notes on Full Name and Copy vCard

* Full Name display: Full Name is shown as a non-editable labeled display beneath the First/Last inputs. Display caption: "Full Name (derived)" and helper text "(derived from first and last name)" so users understand the behavior.
* Copy vCard: The Copy vCard action is located in a separate "Show vCard" section placed after the Generate QR button. Clicking Show vCard reveals the vCard text and provides a Copy button. This keeps the QR preview focused on visual exports (PNG/SVG/Share) while keeping text export accessible.

UX Specification

Layout

Single page.

Desktop

Two-column layout:
Left

Right

Form

QR Preview
Mobile

Stacked:

1. Form
2. Generate Button
3. QR Section

Sticky generate button at bottom on mobile.

⸻

Design Language

Inspired by:

* Linear
* Stripe
* Apple utility pages

Characteristics:

Colors

Light:

* soft whites
* muted grays

Dark:

* neutral blacks
* subtle borders

Spacing

Generous spacing.

Corners

Rounded-lg / rounded-xl

Shadows

Minimal.

Typography

Recommended:

Inter

Fallback:
system-ui

⸻

UI Components

Form Sections

Accordion/card sections:

Identity

Phone Numbers

Emails

Websites

Addresses

Social Profiles

Notes

Reduces cognitive overload.

⸻

Buttons

Primary:
Generate QR

Secondary:

* Download PNG
* Download SVG
* Copy vCard
* Share
* Clear

⸻

Toast Messages

Examples:

After generate:

QR generated successfully

After copy:

vCard copied

After clear:

Data cleared

⸻

6. vCard Standard

Version

vCard 3.0

Reason:
Maximum compatibility:

* iPhone Contacts
* Android Contacts
* Samsung Contacts
* Google Contacts

⸻

Encoding Format

Example structure:
BEGIN:VCARD
VERSION:3.0
FN:Ravi Kumar
N:Kumar;Ravi;;;
ORG:Geidea
TITLE:Director of Engineering
TEL;TYPE=CELL:+919999999999
TEL;TYPE=WORK:+911234567890
EMAIL;TYPE=WORK:ravi@email.com
URL:https://linkedin.com/in/ravi
ADR;TYPE=WORK:;;Street;City;State;500001;India
NOTE:Engineering Leader
END:VCARD

7. Functional Requirements

FR-1

User must be able to enter contact details.

⸻

FR-2

User must be able to dynamically add/remove:

* phones
* emails
* websites
* addresses

⸻

FR-3

Application must generate valid vCard 3.0 payload.

⸻

FR-4

Application must generate QR code inline.

⸻

FR-5

Application must support:

* PNG download
* SVG download

⸻

FR-6

Application must persist form state locally.

⸻

FR-7

Application must restore session after refresh.

⸻

FR-8

Clear button must wipe:

* form
* QR
* storage

⸻

FR-9

Only validation:

Full Name required (derived)

Behavior and validation:

* Full Name is derived automatically from First Name + Last Name and is required for generating the vCard.
* The UI shows Full Name as a non-editable label/display (to avoid duplicate inputs). If either First Name or Last Name is entered, Full Name will be auto-populated and satisfy validation.
* Generating a QR without any First Name and Last Name will fail validation (Full Name missing) and show: "Name is required".

⸻

FR-10

Application must work offline after first load.

(PWA-ready architecture even if not full PWA.)

⸻

8. Non-Functional Requirements

Performance

Initial load:
< 2 seconds on mobile 4G.

⸻

Responsiveness

Support:

* iPhone Safari
* Android Chrome
* Desktop Chrome
* Safari
* Edge

⸻

Accessibility

Basic accessibility:

* labels
* focus states
* keyboard navigation
* ARIA support via shadcn

⸻

Reliability

Generated QR must scan successfully on:

* iPhone Camera
* Android Camera
* Google Lens

⸻

9. Suggested Folder Structure
src/
├── components/
│   ├── ContactForm.tsx
│   ├── DynamicFieldArray.tsx
│   ├── QRPreview.tsx
│   ├── DownloadActions.tsx
│   ├── ThemeProvider.tsx
│   └── ui/
│
├── lib/
│   ├── generateVCard.ts
│   ├── generateQRCode.ts
│   ├── localStorage.ts
│   └── download.ts
│
├── types/
│   └── contact.ts
│
├── hooks/
│   └── useLocalStorage.ts
│
├── App.tsx
└── main.tsx
10. Acceptance Criteria

A release is complete when:

✅ User enters form details
✅ Name-only works
✅ Multiple phones/emails supported
✅ QR scans successfully on iPhone & Android
✅ Contact imports correctly
✅ PNG download works
✅ SVG download works
✅ Mobile responsive
✅ Dark mode auto works
✅ Refresh restores data
✅ Clear button resets everything
✅ Works from GitHub Pages

⸻

11. Recommended App Name

A few clean options:

* vCard QR Generator (simple)
* Contact QR
* Scan2Contact
* QR Contact Card
* vCardify
* TapContact
* QuickContact QR

Recommendation:
vCard QR Generator for clarity and SEO.