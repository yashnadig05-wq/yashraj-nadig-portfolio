/**
 * SINGLE SOURCE OF TRUTH FOR ALL PUBLIC CONTENT.
 *
 * Everything a visitor reads lives here. Edit freely — the 3D world and
 * the scroll choreography re-measure themselves automatically.
 *
 * Conventions
 * - `PLACEHOLDER` values are rendered with a visible "to be confirmed" style
 *   so they can never be mistaken for real information. Replace them.
 * - Lines marked `// DRAFT` are copy written from the brief for you to
 *   approve or rewrite. They contain no invented facts.
 * - Status values distinguish completed work, ongoing work, academic
 *   projects, concepts and ambitions. Keep them honest.
 */

export const PLACEHOLDER = '__PLACEHOLDER__' as const
export const isPlaceholder = (v: string | undefined | null) => !v || v === PLACEHOLDER

export type Status =
  | 'Ongoing development'
  | 'Academic project'
  | 'Early research & setup'
  | 'Concept'
  | 'Completed'
  | 'Experiment'
  | 'Ambition'

export const person = {
  name: 'Yashraj Nadig',
  fullName: 'Yashraj N. Nadig',
  tagline: 'A mind beyond boundaries.',
  roles: ['Entrepreneur', 'Innovator', 'Creator', 'Visionary'],
  location: 'Chitradurga, Karnataka, India',
  current: 'BBA Entrepreneurship · Woxsen University, Hyderabad',
}

export const media = {
  portraitStudio: '/media/cutout-studio.webp', // background removed
  portraitFormal: '/media/cutout-formal.webp', // background removed
  figureFull: '/media/cutout-garden.webp', // background removed
  fieldHorizon: '/media/field-horizon.webp',
  fieldGaze: '/media/field-gaze.webp',
  fieldWalk: '/media/field-walk.webp',
  hillsTravel: '/media/hills-travel.webp',
  motorcycle: '/media/cutout-motorcycle.webp', // background removed
  signature: '/media/signature.png',
}

export const identity = {
  kicker: 'Chapter 01 — Identity',
  headline: ['Not built to follow a path.', 'Built to create one.'],
  facts: [
    { label: 'Name', value: 'Yashraj N. Nadig' },
    { label: 'From', value: 'Chitradurga, Karnataka, India' },
    { label: 'Now', value: 'BBA in Entrepreneurship, Woxsen University, Hyderabad' },
    { label: 'Drawn to', value: 'Entrepreneurship · Technology · Creativity · Innovation' },
  ],
  // DRAFT — personal philosophy, derived from the site's central idea. Rewrite in your own words.
  philosophy:
    'I believe the world a person inhabits is built from what they choose to learn, notice and pursue. Every interest is a material. Every experience is a structure. I am still building mine — deliberately.',
}

export const origins = {
  kicker: 'Chapter 02 — Origins',
  headline: ['Every structure', 'begins with a foundation.'],
  paragraphs: [
    'I grew up in Chitradurga, Karnataka, in a family with a business background — and with real exposure to farming and agriculture. Business was never an abstract idea at home; neither was the land.',
    'My father is my biggest inspiration. I admire the journey he made from humble beginnings to building success, and his example is a large part of why business and entrepreneurship became my direction.',
  ],
  pull: 'His journey is the first architecture I ever studied.', // DRAFT
}

export const academics = {
  kicker: 'Chapter 03 — Academic Journey',
  headline: ['From the sciences', 'to the business of building.'],
  steps: [
    {
      anchor: 'academic-1',
      stage: 'Secondary · Class 10',
      institution: 'Vidya Vikas Vidya Samasthe',
      detail: 'Completed Class 10',
      result: '84.64%',
    },
    {
      anchor: 'academic-2',
      stage: 'Higher Secondary · Class 12',
      institution: 'Vidvath PU College',
      detail: 'PCMB — Physics, Chemistry, Mathematics & Biology',
      result: '82%',
    },
    {
      anchor: 'academic-3',
      stage: 'Undergraduate · 2026 – 2030',
      institution: 'Woxsen University, Hyderabad',
      detail: 'BBA in Entrepreneurship — currently enrolled',
      result: 'In progress',
    },
  ],
  why:
    'I chose entrepreneurship because of my interest in business and my father’s influence — and because I wanted to explore where science and business meet. A PCMB foundation, carried into a business degree, is that bridge.',
}

export const learning = {
  kicker: 'Chapter 04 — The Way I Think & Learn',
  headline: ['Four ways in.', 'One connected mind.'],
  intro:
    'I learn by combining four approaches. None of them works alone; each one sharpens the others.',
  modes: [
    {
      key: 'read',
      title: 'Read & Research',
      body: 'Reading deeply and researching a subject until its structure becomes clear.',
    },
    {
      key: 'watch',
      title: 'Watch & Absorb',
      body: 'Educational videos to see ideas explained, demonstrated and put into motion.',
    },
    {
      key: 'experiment',
      title: 'Experiment',
      body: 'Practical experimentation — testing an idea by actually building or trying it.',
    },
    {
      key: 'discuss',
      title: 'Discuss',
      body: 'Conversations with people, mentors and experts to challenge and refine thinking.',
    },
  ],
  tendenciesLabel: 'How I describe the way I work',
  tendencies: ['Visionary', 'Strategist', 'Creator', 'Ambitious leader'],
  motivationsLabel: 'What drives me',
  motivations: ['Legacy', 'Freedom & independence', 'Impact', 'Excellence & achievement', 'Financial success'],
  ambition:
    'My long-term aspiration is to become a global business leader and to lead an internationally recognised business group.',
}

export const interests = {
  kicker: 'Chapter 05 — Interests & Inspirations',
  headline: ['What pulls', 'my attention.'],
  note: 'Interests and inspirations — the things I study, follow and admire. Not claims of professional experience.',
  groups: [
    { title: 'Technology', items: ['Artificial intelligence', 'Emerging innovations'], image: undefined as string | undefined, caption: undefined as string | undefined },
    { title: 'Machines', items: ['Automobiles', 'BMW & supercars', 'Formula 1 & motorsport'], image: media.motorcycle, caption: 'My motorcycle' },
    { title: 'Markets', items: ['Business', 'Finance & investing'], image: undefined },
    { title: 'Movement', items: ['Travelling', 'Exploring new places'], image: media.hillsTravel, caption: undefined },
    { title: 'Image', items: ['Photography', 'Cinematography'], image: undefined },
    { title: 'Form', items: ['Design', 'Architecture & aesthetics'], image: undefined },
  ],
  screenLabel: 'Stories on screen I return to',
  screen: ['Marvel Cinematic Universe', 'KGF', 'Animal', 'Mahaan', 'Saaho'],
}

export interface Project {
  id: string
  anchor: string
  index: string
  title: string
  tagline?: string
  category: string
  status: Status
  description: string
  purpose: string
  role: string // PLACEHOLDER until confirmed
  link?: string
  emblem?: string
  images: { src: string; alt: string; caption?: string }[]
  layers?: { label: string; status: Status; body: string }[]
  details?: { label: string; items: string[] }
  disclaimer: string
}

export const projects: Project[] = [
  {
    id: 'yathi-vana',
    anchor: 'project-vana',
    index: '01',
    title: 'Yathi Vana',
    tagline: 'Beyond the Ordinary',
    category: 'Hospitality & resort development',
    status: 'Ongoing development',
    description:
      'A hospitality and resort development concept — premium hospitality shaped by nature, landscape and considered architecture.',
    purpose:
      'To explore how a resort can feel genuinely beyond the ordinary: rooted in its landscape, calm in its design and premium in its experience.', // DRAFT
    role: PLACEHOLDER,
    link: 'https://radiant-choux-df070a.netlify.app/',
    emblem: '/media/yathi-vana-emblem-light.webp',
    images: [{ src: '/media/yathi-vana-logo-light.webp', alt: 'Yathi Vana brand mark — Beyond the Ordinary' }],
    disclaimer: 'Ongoing development initiative. Facilities shown or described are planned, not operational.',
  },
  {
    id: 'aeriva',
    anchor: 'project-aeriva',
    index: '02',
    title: 'Aeriva',
    category: 'Science & innovation — academic project',
    status: 'Academic project',
    description:
      'An academic project exploring algae and biotechnology concepts — an attempt to connect scientific exploration with business innovation.',
    purpose: 'To investigate how living biological systems might become the basis of a useful product.', // DRAFT
    role: PLACEHOLDER,
    link: 'https://dainty-vacherin-5e4da2.netlify.app/',
    emblem: '/media/aeriva-emblem-clear.webp',
    images: [
      { src: '/media/aeriva-product.webp', alt: 'Concept render of the Aeriva bioreactor: ivory body, gold crown with a solar top, and a glowing algae column', caption: 'Concept render — not a manufactured product' },
    ],
    layers: [
      { label: 'Scientific exploration', status: 'Academic project', body: 'Algae and biotechnology concepts explored as part of an academic project.' },
      { label: 'Product concept', status: 'Concept', body: 'Visual design studies of a possible product. The renders are conceptual visualisations.' },
      { label: 'Commercial path', status: 'Ambition', body: 'A future possibility — not validated, not launched.' },
    ],
    disclaimer: 'No performance figures are claimed. Concept renders are illustrative.',
  },
  {
    id: 'yathi-exports',
    anchor: 'project-exports',
    index: '03',
    title: 'Yathi Global Exports',
    category: 'Premium Indian botanicals & spices',
    status: 'Early research & setup',
    description:
      'A developing business initiative focused on premium Indian botanicals and spices, drawing on India’s agricultural heritage.',
    purpose: 'To bring carefully sourced Indian botanicals to an international market.', // DRAFT
    role: PLACEHOLDER,
    link: undefined,
    emblem: '/media/yathi-emblem-light.webp',
    images: [],
    details: {
      label: 'Product interests',
      items: ['Byadgi chilli', 'Curry leaves', 'Coriander', 'Ashwagandha', 'Black pepper', 'Moringa', 'Turmeric'],
    },
    disclaimer: 'In early research and business setup. Not yet registered or exporting commercially; no revenue is implied.',
  },
]

/** Add confirmed projects here — each becomes a card in "Other work". */
export const otherWork: { title: string; description: string; status: Status; link?: string }[] = []

export const skills = {
  kicker: 'Chapter 07 — Capabilities',
  headline: ['Areas I am', 'deliberately developing.'],
  note: 'These are areas of interest and active development — not verified ratings. Each can be validated with evidence as it grows.',
  items: [
    { title: 'Entrepreneurship & business thinking', body: 'Seeing opportunities as systems of value, people and risk.', validated: false, evidence: '' },
    { title: 'Strategic thinking', body: 'Working backwards from a long-term goal to the next useful step.', validated: false, evidence: '' },
    { title: 'Research & problem exploration', body: 'Investigating a problem before proposing a solution.', validated: false, evidence: '' },
    { title: 'Technology & AI', body: 'Following AI and emerging technology and how they reshape business.', validated: false, evidence: '' },
    { title: 'Creative thinking & design', body: 'An eye for brand, visual identity, space and aesthetics.', validated: false, evidence: '' },
    { title: 'Communication & collaboration', body: 'Learning through discussion with peers, mentors and experts.', validated: false, evidence: '' },
    { title: 'Project development & experimentation', body: 'Turning ideas into concepts, prototypes and early initiatives.', validated: false, evidence: '' },
  ],
}

export const future = {
  kicker: 'Chapter 08 — Future Vision',
  statement: ['The future is not', 'something I wait for.', 'It is something', 'I intend to build.'],
  label: 'Ambitions — not achievements',
  ambitions: [
    'Build meaningful businesses',
    'Integrate science, technology and entrepreneurship',
    'Create international impact',
    'Become a global business leader',
    'Build a lasting legacy',
  ],
}

export const contact = {
  kicker: 'Chapter 09 — Contact',
  headline: ['Let’s build', 'something.'],
  // Replace PLACEHOLDER with real values. Empty / placeholder links are shown as "to be added".
  email: 'yashnadig05@gmail.com',
  phone: { display: '+91 63620 79963', href: 'tel:+916362079963' },
  links: [
    { label: 'LinkedIn', href: PLACEHOLDER },
    { label: 'GitHub', href: PLACEHOLDER },
  ],
  closing: 'The world is still under construction.',
}

/** Chapter index used by the navigation menu and progress rail. */
export const chapters = [
  { id: 'prologue', label: 'Prologue', anchor: 'hero' },
  { id: 'identity', label: 'Identity', anchor: 'identity' },
  { id: 'origins', label: 'Origins', anchor: 'origins' },
  { id: 'academics', label: 'Academic Journey', anchor: 'academic-1' },
  { id: 'learning', label: 'Think & Learn', anchor: 'learning' },
  { id: 'interests', label: 'Interests', anchor: 'interests' },
  { id: 'projects', label: 'Projects', anchor: 'project-vana' },
  { id: 'skills', label: 'Capabilities', anchor: 'skills' },
  { id: 'future', label: 'Future Vision', anchor: 'future' },
  { id: 'contact', label: 'Contact', anchor: 'contact' },
]
