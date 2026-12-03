/**
 * Editable structure of each website page. The admin page editor renders forms from
 * these definitions and the public pages read the same keys from `page.content`.
 * To add a new editable field: add it here and read it in the matching file in src/pages.
 */

const seoGroup = {
  title: 'Search engine & sharing (SEO)',
  description: 'Leave blank to use the defaults from Settings.',
  fields: [
    { name: 'seo.title', label: 'Meta title', hint: 'Shown in Google results and browser tabs (50–60 characters is ideal).', max: 160, full: true },
    { name: 'seo.description', label: 'Meta description', type: 'textarea', rows: 2, max: 320, hint: 'Short summary for Google results (140–160 characters).' },
    { name: 'seo.image', label: 'Sharing image (Open Graph)', type: 'image', folder: 'seo' },
  ],
};

const pageTitle = { name: 'title', label: 'Page name', hint: 'Used in the browser tab and breadcrumbs.' };

const HOME_SECTIONS = [
  { value: 'highlights', label: 'Highlights strip' },
  { value: 'ganesh', label: 'Salutations to Lord Ganesh' },
  { value: 'intro', label: 'Pandit Ji introduction' },
  { value: 'services', label: 'Services' },
  { value: 'ctaBand', label: 'Call-to-action band' },
  { value: 'process', label: 'Booking / ritual process' },
  { value: 'recognition', label: 'Awards preview' },
  { value: 'testimonials', label: 'Testimonials' },
];

export const PAGE_META = {
  home: { label: 'Home', path: '/' },
  about: { label: 'About Us', path: '/about' },
  services: { label: 'Services page', path: '/services' },
  gaya: { label: 'Gaya Ji Darshan', path: '/gaya-ji-darshan' },
  contact: { label: 'Contact Us', path: '/contact' },
  awards: { label: 'Awards page', path: '/awards' },
  booking: { label: 'Booking page', path: '/book' },
};

export const PAGE_SCHEMAS = {
  home: [
    {
      title: 'Hero',
      description: 'The first thing visitors see.',
      fields: [
        { name: 'content.hero.eyebrow', label: 'Small heading' },
        { name: 'content.hero.heading', label: 'Main heading', required: true },
        { name: 'content.hero.description', label: 'Description', type: 'textarea', rows: 3 },
        { name: 'content.hero.primaryLabel', label: 'Main button text' },
        { name: 'content.hero.primaryLink', label: 'Main button link', hint: 'e.g. /book or /contact' },
        { name: 'content.hero.whatsappLabel', label: 'WhatsApp button text', full: true },
        { name: 'content.hero.image', label: 'Main image (tall)', type: 'image', folder: 'home', aspect: 'aspect-[3/4]' },
        { name: 'content.hero.secondaryImage', label: 'Small overlapping image', type: 'image', folder: 'home' },
      ],
    },
    {
      title: 'Section order',
      description: 'Arrange the homepage sections. Each section can also be hidden below.',
      fields: [{ name: 'content.sectionOrder', label: 'Sections (top to bottom)', type: 'order', options: HOME_SECTIONS }],
    },
    {
      title: 'Highlights strip',
      toggle: 'content.highlights.enabled',
      fields: [{
        name: 'content.highlights.items', label: 'Highlights', type: 'repeater', itemLabel: 'Highlight', max: 4,
        fields: [{ name: 'value', label: 'Figure (optional)', hint: 'e.g. 20+' }, { name: 'title', label: 'Title' }, { name: 'text', label: 'Text', type: 'textarea', rows: 2 }],
      }],
    },
    {
      title: 'Salutations to Lord Ganesh',
      toggle: 'content.ganesh.enabled',
      fields: [
        { name: 'content.ganesh.mantra', label: 'Mantra line (Devanagari)' },
        { name: 'content.ganesh.heading', label: 'Heading' },
        { name: 'content.ganesh.text', label: 'Text', type: 'textarea', rows: 3 },
        { name: 'content.ganesh.ctaLabel', label: 'Link text' },
        { name: 'content.ganesh.ctaLink', label: 'Link URL' },
        { name: 'content.ganesh.image', label: 'Image', type: 'image', folder: 'home', aspect: 'aspect-[4/5]' },
      ],
    },
    {
      title: 'Pandit Ji introduction',
      toggle: 'content.intro.enabled',
      fields: [
        { name: 'content.intro.eyebrow', label: 'Small heading' },
        { name: 'content.intro.heading', label: 'Heading' },
        { name: 'content.intro.text', label: 'Introduction text', type: 'textarea', rows: 4 },
        { name: 'content.intro.ctaLabel', label: 'Button text' },
        { name: 'content.intro.ctaLink', label: 'Button link' },
        { name: 'content.intro.imageCaption', label: 'Photo caption', full: true },
        { name: 'content.intro.image', label: 'Photo', type: 'image', folder: 'home', aspect: 'aspect-[4/5]' },
      ],
    },
    {
      title: 'Services section',
      description: 'Choose which services appear here with “Show on homepage” in Services.',
      toggle: 'content.services.enabled',
      fields: [
        { name: 'content.services.eyebrow', label: 'Small heading' },
        { name: 'content.services.heading', label: 'Heading' },
        { name: 'content.services.text', label: 'Intro text (optional)', type: 'textarea', rows: 2 },
      ],
    },
    {
      title: 'Call-to-action band',
      toggle: 'content.ctaBand.enabled',
      fields: [
        { name: 'content.ctaBand.heading', label: 'Heading' },
        { name: 'content.ctaBand.buttonLabel', label: 'Button text' },
        { name: 'content.ctaBand.text', label: 'Text', type: 'textarea', rows: 2 },
        { name: 'content.ctaBand.buttonLink', label: 'Button link' },
        { name: 'content.ctaBand.image', label: 'Image', type: 'image', folder: 'home' },
      ],
    },
    {
      title: 'Ritual process / how booking works',
      toggle: 'content.process.enabled',
      fields: [
        { name: 'content.process.eyebrow', label: 'Small heading' },
        { name: 'content.process.heading', label: 'Heading' },
        {
          name: 'content.process.steps', label: 'Steps', type: 'repeater', itemLabel: 'Step', max: 6,
          fields: [{ name: 'title', label: 'Title', full: true }, { name: 'text', label: 'Text', type: 'textarea', rows: 2 }],
        },
      ],
    },
    {
      title: 'Awards preview',
      description: 'Shows the first awards from Awards management.',
      toggle: 'content.recognition.enabled',
      fields: [
        { name: 'content.recognition.eyebrow', label: 'Small heading' },
        { name: 'content.recognition.heading', label: 'Heading' },
        { name: 'content.recognition.text', label: 'Text (optional)', type: 'textarea', rows: 2 },
        { name: 'content.recognition.ctaLabel', label: 'Link text' },
      ],
    },
    {
      title: 'Testimonials section',
      description: 'Testimonials themselves are managed in Testimonials.',
      toggle: 'content.testimonials.enabled',
      fields: [
        { name: 'content.testimonials.eyebrow', label: 'Small heading' },
        { name: 'content.testimonials.heading', label: 'Heading' },
        { name: 'content.testimonials.text', label: 'Text', type: 'textarea', rows: 2 },
      ],
    },
    seoGroup,
  ],

  about: [
    { title: 'Page', fields: [pageTitle] },
    {
      title: 'Header',
      fields: [
        { name: 'content.hero.eyebrow', label: 'Small heading' },
        { name: 'content.hero.heading', label: 'Heading', full: true },
        { name: 'content.hero.image', label: 'Header image', type: 'image', folder: 'about', aspect: 'aspect-[4/5]' },
      ],
    },
    {
      title: 'Who we are',
      fields: [
        { name: 'content.who.eyebrow', label: 'Small heading' },
        { name: 'content.who.heading', label: 'Heading' },
        { name: 'content.who.lead', label: 'Lead sentence', type: 'textarea', rows: 2 },
        { name: 'content.who.text', label: 'Text', type: 'textarea', rows: 4, hint: 'Leave a blank line between paragraphs.' },
        { name: 'content.who.image', label: 'Main image', type: 'image', folder: 'about', aspect: 'aspect-square' },
        { name: 'content.who.secondaryImage', label: 'Second image', type: 'image', folder: 'about' },
      ],
    },
    {
      title: 'Mission & vision',
      fields: [
        { name: 'content.mission.label', label: 'Mission label' },
        { name: 'content.mission.title', label: 'Mission title' },
        { name: 'content.mission.text', label: 'Mission text', type: 'textarea', rows: 3 },
        { name: 'content.vision.label', label: 'Vision label' },
        { name: 'content.vision.title', label: 'Vision title' },
        { name: 'content.vision.text', label: 'Vision text', type: 'textarea', rows: 3 },
      ],
    },
    {
      title: 'Pandit Ji profile',
      toggle: 'content.profile.enabled',
      fields: [
        { name: 'content.profile.eyebrow', label: 'Small heading' },
        { name: 'content.profile.name', label: 'Name' },
        { name: 'content.profile.role', label: 'Title / role', full: true },
        { name: 'content.profile.bio', label: 'Biography', type: 'textarea', rows: 6, hint: 'Leave a blank line between paragraphs.' },
        { name: 'content.profile.expertise', label: 'Areas of expertise', type: 'list', addLabel: 'Add expertise' },
        { name: 'content.profile.image', label: 'Portrait', type: 'image', folder: 'about', aspect: 'aspect-[4/5]' },
      ],
    },
    {
      title: 'Religious & spiritual approach',
      toggle: 'content.approach.enabled',
      fields: [
        { name: 'content.approach.eyebrow', label: 'Small heading' },
        { name: 'content.approach.heading', label: 'Heading' },
        {
          name: 'content.approach.items', label: 'Points', type: 'repeater', itemLabel: 'Point', max: 6,
          fields: [{ name: 'title', label: 'Title', full: true }, { name: 'text', label: 'Text', type: 'textarea', rows: 2 }],
        },
      ],
    },
    {
      title: 'History',
      fields: [
        { name: 'content.history.heading', label: 'Heading', full: true },
        { name: 'content.history.text', label: 'Text', type: 'textarea', rows: 4 },
        { name: 'content.history.image', label: 'Image', type: 'image', folder: 'about' },
      ],
    },
    seoGroup,
  ],

  services: [
    { title: 'Page', fields: [pageTitle] },
    {
      title: 'Header',
      description: 'Individual services are managed in Services.',
      fields: [
        { name: 'content.hero.eyebrow', label: 'Small heading' },
        { name: 'content.hero.heading', label: 'Heading' },
        { name: 'content.hero.text', label: 'Intro text', type: 'textarea', rows: 3 },
        { name: 'content.hero.image', label: 'Header image', type: 'image', folder: 'services', aspect: 'aspect-[4/5]' },
      ],
    },
    seoGroup,
  ],

  gaya: [
    { title: 'Page', fields: [pageTitle] },
    {
      title: 'Header',
      description: 'Sacred places are managed in Gaya Ji Places.',
      fields: [
        { name: 'content.hero.eyebrow', label: 'Small heading' },
        { name: 'content.hero.heading', label: 'Heading' },
        { name: 'content.hero.text', label: 'Intro text', type: 'textarea', rows: 3 },
        { name: 'content.hero.image', label: 'Header image', type: 'image', folder: 'gaya', aspect: 'aspect-[4/5]' },
      ],
    },
    {
      title: 'Places section',
      fields: [
        { name: 'content.places.eyebrow', label: 'Small heading' },
        { name: 'content.places.heading', label: 'Heading' },
      ],
    },
    {
      title: 'Place of worship (Pind Daan vedis)',
      fields: [
        { name: 'content.worship.heading', label: 'Heading' },
        { name: 'content.worship.intro', label: 'Intro sentence' },
        { name: 'content.worship.text', label: 'Text', type: 'textarea', rows: 10, hint: 'Leave a blank line between paragraphs.' },
        { name: 'content.worship.sarovars', label: 'Sarovars / ponds', type: 'textarea', rows: 2, hint: 'Comma-separated list.' },
        { name: 'content.worship.imageCaption', label: 'Image caption', full: true },
        { name: 'content.worship.image', label: 'Image', type: 'image', folder: 'gaya', aspect: 'aspect-square' },
      ],
    },
    {
      title: 'Additional gallery',
      description: 'Extra photos shown in the page’s image viewer.',
      fields: [{ name: 'content.gallery', label: 'Gallery images', type: 'gallery', folder: 'gaya' }],
    },
    seoGroup,
  ],

  contact: [
    { title: 'Page', fields: [pageTitle] },
    {
      title: 'Header',
      description: 'Phone, email, address and map location are edited in Settings.',
      fields: [
        { name: 'content.hero.eyebrow', label: 'Small heading' },
        { name: 'content.hero.heading', label: 'Heading' },
        { name: 'content.hero.image', label: 'Header image', type: 'image', folder: 'contact', aspect: 'aspect-[4/5]' },
      ],
    },
    {
      title: 'Contact form',
      fields: [
        { name: 'content.form.eyebrow', label: 'Small heading' },
        { name: 'content.form.heading', label: 'Heading' },
        { name: 'content.form.text', label: 'Text', type: 'textarea', rows: 2 },
        { name: 'content.form.successMessage', label: 'Message shown after sending', type: 'textarea', rows: 2 },
        { name: 'content.showMap', label: 'Show Google map', type: 'toggle', hint: 'Uses the map location from Settings.' },
      ],
    },
    seoGroup,
  ],

  awards: [
    { title: 'Page', fields: [pageTitle] },
    {
      title: 'Header',
      description: 'Awards are managed in Awards.',
      fields: [
        { name: 'content.hero.eyebrow', label: 'Small heading' },
        { name: 'content.hero.heading', label: 'Heading' },
        { name: 'content.hero.text', label: 'Intro text', type: 'textarea', rows: 2 },
      ],
    },
    seoGroup,
  ],

  booking: [
    { title: 'Page', fields: [pageTitle] },
    {
      title: 'Header',
      fields: [
        { name: 'content.hero.eyebrow', label: 'Small heading' },
        { name: 'content.hero.heading', label: 'Heading' },
        { name: 'content.hero.text', label: 'Intro text', type: 'textarea', rows: 2 },
      ],
    },
    {
      title: 'Booking form messages',
      fields: [
        { name: 'content.notice', label: 'Notice above the form', type: 'textarea', rows: 2, hint: 'Make clear that a request is not a confirmed appointment.' },
        { name: 'content.successMessage', label: 'Message shown after sending', type: 'textarea', rows: 2 },
      ],
    },
    seoGroup,
  ],
};
