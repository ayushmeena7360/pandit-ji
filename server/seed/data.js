/**
 * Initial website content, taken from the reference website https://panditjiingaya.com/
 * (Home, About, Services, Gaya Ji Darshan, Contact and Awards pages).
 * Image values are file names in ./assets – the seed script uploads them to the
 * configured storage and swaps in the resulting URLs.
 */

export const settings = {
  siteName: 'Panditjiingaya',
  tagline: 'Your Faith Center',
  logo: 'asset:panditjiingayalogo2.png|logo',
  favicon: 'asset:panditjiingayalogo2.png|favicon',
  contact: {
    phone: '9576015726',
    alternatePhone: '',
    whatsapp: '919576015726',
    whatsappMessage: 'Namaste Pandit Ji, I would like to know more about your religious ritual services in Gaya Ji.',
    email: 'subodhshastrigayjipt@gmail.com',
    address: 'Near Mangla Gauri, Gaya Ji, Bihar – 823001',
    mapQuery: 'Mangla Gauri Temple, Gaya, Bihar 823001',
    hours: '',
  },
  social: { facebook: '', instagram: '', youtube: '', x: '', linkedin: '' },
  cta: {
    eyebrow: 'Join us',
    heading: 'Contact us today for your religious needs.',
    text: 'We look forward to providing you with the best services. Please contact us.',
    buttonLabel: 'Receive service',
  },
  footer: {
    about:
      'Panditjiingaya is a prominent religious ritual service center based in Gaya, the land of liberation and knowledge, operated by Pandit Subodh Shastri Ji.',
    copyright: 'Copyright © {year} Panditjiingaya. All rights reserved.',
  },
  seo: {
    title: 'Panditjiingaya – गयाजी में धार्मिक अनुष्ठान और कर्मकांड सेवाएँ',
    description:
      'Religious ritual services in Gaya Ji by Pandit Subodh Shastri Ji. We organize Pind Daan, Havan & Yajna, housewarming ceremonies, astrological services and other rituals with devotion and accuracy.',
    keywords: 'Pandit in Gaya, Pind Daan Gaya, Gaya Ji, Pandit Subodh Shastri, Havan, Griha Pravesh, astrology Gaya, Vishnupad',
    ogImage: 'asset:pexels-photo-32111234-683x1024.jpeg',
  },
};

export const pages = {
  home: {
    title: 'Home',
    seo: { title: '', description: '', image: '' },
    content: {
      sectionOrder: ['highlights', 'ganesh', 'intro', 'services', 'ctaBand', 'process', 'recognition', 'testimonials'],
      hero: {
        eyebrow: 'Your Faith Center',
        heading: 'Religious Ritual Services in Gaya',
        description: 'We organize various religious rituals and ceremonies for you in Gaya with devotion and accuracy.',
        primaryLabel: 'Book Pandit Ji',
        primaryLink: '/book',
        whatsappLabel: 'WhatsApp Pandit Ji',
        image: 'asset:pexels-photo-32111234-683x1024.jpeg',
        secondaryImage: 'asset:pexels-photo-34056594-1024x682.jpeg',
      },
      highlights: {
        enabled: true,
        items: [
          { value: '20+', title: 'Expert Pandits', text: 'The experience and knowledge of our pandits are unique.' },
          { value: '98%', title: 'Purity and Devotion', text: 'Purity and devotion are maintained in all our rituals.' },
          { value: '98%', title: 'Personalized Service', text: 'Personalized arrangements for rituals are made according to your needs.' },
        ],
      },
      ganesh: {
        enabled: true,
        mantra: '॥ श्री गणेशाय नमः ॥',
        heading: 'Salutations to Lord Ganesh',
        text: 'We conduct various religious rituals with reverence and precision, as per your cultural and religious suggestions.',
        image: 'asset:WhatsApp-Image-2026-04-05-at-1.30.03-AM-835x1024.jpeg',
        ctaLabel: 'Read more',
        ctaLink: '/about',
      },
      intro: {
        enabled: true,
        eyebrow: 'Read more about us',
        heading: 'Our Expertise in Religious Rituals',
        text: 'Panditjiingaya is a prominent religious ritual service center based in Gaya, the land of liberation and knowledge, operated by Pandit Subodh Shastri Ji.',
        image: 'asset:WhatsApp-Image-2026-04-05-at-1.30.09-AM-770x1024.jpeg',
        imageCaption: 'Pandit Subodh Shastri Ji',
        ctaLabel: 'About Pandit Ji',
        ctaLink: '/about',
      },
      services: {
        enabled: true,
        eyebrow: 'Our Services',
        heading: 'Special Religious Ritual Services',
        text: '',
      },
      ctaBand: {
        enabled: true,
        heading: 'Join us to simplify life',
        text: 'Contact our experienced pundit today for proper completion of your religious rituals.',
        buttonLabel: 'Get service',
        buttonLink: '/contact',
        image: 'asset:WhatsApp-Image-2026-04-05-at-1.30.11-AM-1024x1024.jpeg',
      },
      process: {
        enabled: true,
        eyebrow: 'Our Methodology',
        heading: 'Details of the Ritual Process',
        steps: [
          { title: 'Contact Us', text: 'You can contact us via phone or email for information about weddings or other rituals.' },
          { title: 'Schedule Timing', text: 'We schedule a suitable time for you so that all your wishes can be fulfilled.' },
          { title: 'Organizing the Ritual', text: 'We arrange all necessary rituals as per your instructions.' },
        ],
      },
      recognition: {
        enabled: true,
        eyebrow: 'Awards',
        heading: 'Honours received by Pandit Subodh Shastri Ji',
        text: '',
        ctaLabel: 'View all awards',
      },
      testimonials: {
        enabled: true,
        eyebrow: 'Customer Satisfaction',
        heading: 'Reviews from our satisfied customers',
        text: 'The feedback from our satisfied customers reflects the quality of our work.',
      },
    },
  },

  about: {
    title: 'About',
    seo: {
      title: '',
      description: 'Learn about Panditjiingaya and Pandit Subodh Shastri Ji – a religious ritual service center in Gaya Ji serving devotees with faith, precision and traditional knowledge.',
      image: '',
    },
    content: {
      hero: {
        eyebrow: 'About',
        heading: 'Join with Pandit Ji, know the importance of Gaya Ji',
        image: 'asset:pexels-photo-34753111-1024x682.jpeg',
      },
      who: {
        eyebrow: 'Who We Are',
        heading: 'Correct guidance for your faith',
        lead: 'Our center excels in religious rituals with experience and traditional knowledge, connecting hundreds of satisfied clients.',
        text: 'Under the leadership of Pandit Subodh Shastri Ji, we perform your religious works with complete dedication. Our service brings peace and spiritual awareness to your rituals.',
        image: 'asset:WhatsApp-Image-2026-04-05-at-1.30.11-AM-1024x1024.jpeg',
        secondaryImage: 'asset:pexels-photo-34056594-1024x682.jpeg',
      },
      profile: {
        enabled: true,
        eyebrow: 'Pandit Ji',
        name: 'Pandit Subodh Shastri Ji',
        role: 'Panditjiingaya, Gaya Ji',
        image: 'asset:WhatsApp-Image-2026-04-05-at-1.30.09-AM-770x1024.jpeg',
        bio: 'Panditjiingaya is a prominent religious ritual service center based in Gaya, the land of liberation and knowledge, operated by Pandit Subodh Shastri Ji.\n\nUnder his leadership, every ritual is performed with complete dedication, faith and precision – from Pind Daan and Shraddha at the sacred vedis of Gaya Ji to Havan, Yajna, housewarming ceremonies and astrological guidance.',
        expertise: ['Pind Daan, Shraddha & Tarpan', 'Havan & Yajna', 'Housewarming ceremonies', 'Marriage and other important rites', 'Astrological services & Lal Kitab remedies'],
      },
      mission: {
        title: 'Religious Service',
        label: 'Our Mission',
        text: 'Our mission is to provide excellent service to every devotee in Gaya Ji for their religious rituals and ceremonies. Led by Pandit Subodh Shastri Ji, we follow all processes with faith and precision.',
      },
      vision: {
        title: 'Spiritual Development',
        label: 'Our Vision',
        text: 'Our vision is to establish this esteemed center located in Gaya Ji as the most reliable religious ritual service center across India, where every devotee can experience peace of soul and liberation.',
      },
      approach: {
        enabled: true,
        eyebrow: 'Our approach',
        heading: 'Rituals performed with reverence and precision',
        items: [
          { title: 'Reverence and precision', text: 'We conduct various religious rituals with reverence and precision, as per your cultural and religious suggestions.' },
          { title: 'Purity and devotion', text: 'Purity and devotion are maintained in all our rituals.' },
          { title: 'Personalized service', text: 'Personalized arrangements for rituals are made according to your needs.' },
        ],
      },
      history: {
        heading: 'History of Pandit Ji in Gaya Ji',
        text: 'Panditjiingaya was established as an institution dedicated to religious rites and rituals. Under the leadership of Pandit Subodh Shastri Ji, we have been dedicatedly serving devotees for years while spreading religion, faith, and knowledge.',
        image: 'asset:vishnupad_temple-1024x745.webp',
      },
    },
  },

  services: {
    title: 'Services',
    seo: {
      title: '',
      description: 'Pind Daan, Havan & Yajna, housewarming ceremonies, marriage rites, astrological services and other religious rituals in Gaya Ji by Pandit Subodh Shastri Ji.',
      image: '',
    },
    content: {
      hero: {
        eyebrow: 'Services',
        heading: 'Spiritual Rituals Service',
        text: 'Under the supervision of Pandit Subodh Shastri Ji, each process is carried out meticulously.',
        image: 'asset:pexels-photo-13042375.jpeg',
      },
    },
  },

  gaya: {
    title: 'Gaya Ji Darshan',
    seo: {
      title: '',
      description: 'Gaya Ji Darshan – Vishnupad Temple, Falgu River, Pretshila, Akshay Vat, Sita Kund, Mangla Gauri and Brahmayoni, and the sacred places for Pind Daan in Gaya.',
      image: 'asset:vishnupad_temple-1024x745.webp',
    },
    content: {
      hero: {
        eyebrow: 'गया जी दर्शन',
        heading: 'Gaya Ji Darshan',
        text: 'Gaya, the land of liberation and knowledge, is one of the holiest pilgrimage sites for Hindus, where Pind Daan is performed for the liberation of ancestors.',
        image: 'asset:falgu-nadi-1024x676.jpg',
      },
      places: { eyebrow: 'Sacred sites', heading: 'Main Temples' },
      worship: {
        heading: 'Place of worship',
        intro: 'This is a list of Pindadan and religious sites in Gaya.',
        text: 'Punpun Ghat station is located on the Gaya-Patna railway route. Godavari falls on the way to Mangalagauri. Falgu river flows from Devghat to Pitamaheshwar. Below the Pretshila hill are located the Pretshila and Brahmakundas. Ramshila is near the Panchayati Akhara, while Kakwali is located near the Ramshila hill. Uttarmanas Pitamaheshwar Mohalla is in the Vishnupad region and is known as Dakshinmanas Surya Kund. Udichi Surya Kund and Kankhal Surya Kund are also located in the Vishnupad region.\n\nJihwal is on the bank of Falgu river near Vishnupad temple. Gadadhar Vedi is located in Vishnupad Temple Mandal. The Saraswati Vedi is located on the east side of Amba village on the Gaya-Bodh Gaya road. Matangwapi, Dharmaranya and Bodhidharma are located in Bodh Gaya. Brahma Sarovar and Kakabali are located in Maranpur. Amarshechan and Tarakabrahma are near Mangalagauri temple.\n\nIn the Vishnupad Temple Mandala, Rudra Pada, Brahma Pada, Dakshinagni Pada, Garhyapatyagni Pada, Ahavaniyagni Pada, Avasthyagni Pada, Surya Pada, Kartikeya Pada, Indra Pada, Agastya Pada, Kanvan Pada, Chandra Pada, Ganesh Pada, Kachchhap Pada, Matang Pada, Kashyap Pada and Gajakarna Pada are located.\n\nSitakund and Ramgaya are located on the eastern bank of Falgu river opposite Devghat. Gaya Drishta is in Vishnupad crematorium and Gaya Koop is located in Vishnupad temple mandal. Mund Prishtha and Adi Gaya are located on the Karsili hill. Dhaut Pada and Vaitarani are at the southern gate. Bheem Gaya and Goprastha are located in Mangalagauri. Akshayvat and Kadalol are located in the Maranpur area. Gayatri Ghat is located near Brahmani Ghat.',
        sarovars: 'Brahma Sarovar, Vaitarani Sarovar, Rukmini Talab, Suryakund, Pitamaheshwar, Godavari, Ramshila, Pretshila',
        image: 'asset:WhatsApp-Image-2026-04-06-at-1.19.41-AM-1024x1024.jpeg',
        imageCaption: 'गया जी के सब तीर्थों के नाम – वेदी श्राद्ध करने का स्थान',
      },
      gallery: [],
    },
  },

  contact: {
    title: 'Contact',
    seo: {
      title: '',
      description: 'Contact Pandit Subodh Shastri Ji in Gaya Ji – call or WhatsApp 9576015726 for Pind Daan, Havan, housewarming and other religious rituals.',
      image: '',
    },
    content: {
      hero: {
        eyebrow: 'Contact',
        heading: 'The right way to connect with us',
        image: 'asset:pexels-photo-30679068-683x1024.jpeg',
      },
      form: {
        eyebrow: 'Contact us',
        heading: 'Contact form for your convenience.',
        text: 'Contact us by filling out the form below. Your queries are welcome.',
        successMessage: 'Thank you. Your enquiry has been received – we will contact you shortly.',
      },
      showMap: true,
    },
  },

  awards: {
    title: 'Awards',
    seo: {
      title: '',
      description: 'Awards and honours received by Pandit Subodh Shastri Ji of Panditjiingaya, Gaya Ji.',
      image: '',
    },
    content: {
      hero: {
        eyebrow: 'पुरस्कार',
        heading: 'Awards',
        text: 'Honours and recognitions received by Pandit Subodh Shastri Ji.',
      },
    },
  },

  booking: {
    title: 'Book Pandit Ji',
    seo: {
      title: '',
      description: 'Request a booking with Pandit Subodh Shastri Ji in Gaya Ji for Pind Daan, Havan, housewarming and other religious rituals.',
      image: '',
    },
    content: {
      hero: {
        eyebrow: 'Book Pandit Ji',
        heading: 'Request a ritual booking',
        text: 'Share your details and preferred date. Our team will call or WhatsApp you to confirm the date, time and arrangements.',
      },
      notice: 'This is a booking request, not a confirmed appointment. Your booking is confirmed only after our team contacts you.',
      successMessage: 'Your booking request has been received. It is not confirmed yet – our team will call or WhatsApp you to confirm the date and time.',
    },
  },
};

export const services = [
  {
    title: 'Astrological Services',
    shortDescription:
      'Astrological services including personal horoscope analysis and predictions related to career, marriage, health and love relationships. These services can also be provided via WhatsApp, phone or video call.',
    description:
      'Astrological services including personal horoscope analysis, predictions related to career, marriage, health, and love relationships.\n\nMajor services include horoscope matching, gemstone consultation, remedies for planetary defects (Lal Kitab), auspicious time selection, and annual predictions. These services can also be provided via WhatsApp, phone or video call.',
    highlights: [
      'Personal horoscope analysis',
      'Predictions related to career, marriage, health and love relationships',
      'Horoscope matching',
      'Gemstone consultation',
      'Remedies for planetary defects (Lal Kitab)',
      'Auspicious time selection',
      'Annual predictions',
      'Available via WhatsApp, phone or video call',
    ],
    image: 'asset:pexels-photo-36854242-683x1024.jpeg',
    showOnHome: true,
  },
  {
    title: 'Pind Daan Ritual',
    shortDescription:
      'We provide sincere advice and assistance in post-death rites. Through Shraddha and Tarpan prayers, we conduct all necessary processes to ensure peace for the souls of your loved ones.',
    description:
      'We provide sincere advice and assistance in post-death rites. Through Shraddha and Tarpan prayers, we conduct all necessary processes to ensure peace for the souls of your loved ones. This essential procedure should be performed with reverence.',
    highlights: ['Pind Daan', 'Shraddha', 'Tarpan prayers'],
    image: 'asset:pexels-photo-34753111-1024x682.jpeg',
    showOnHome: true,
  },
  {
    title: 'Housewarming Ceremony',
    shortDescription: 'We conduct housewarming ceremonies with respect so that happiness and prosperity come into your new home.',
    description: 'We conduct housewarming ceremonies with respect so that happiness and prosperity come into your new home.',
    highlights: [],
    image: 'asset:WhatsApp-Image-2026-04-05-at-1.30.11-AM-1024x1024.jpeg',
    showOnHome: true,
  },
  {
    title: 'Message Rituals',
    shortDescription: 'For special message rituals, our experienced pandits provide spiritual knowledge to your family.',
    description: 'For special message rituals, our experienced pandits provide spiritual knowledge to your family.',
    highlights: [],
    image: 'asset:pexels-photo-5343996-1024x575.jpeg',
    showOnHome: true,
  },
  {
    title: 'Havan & Yajna',
    shortDescription:
      'Our organized Havan and Yajna are significant measures to bring positive energy and peace into your life.',
    description:
      'Our organized Havan and Yajna are significant measures to bring positive energy and peace into your life. This religious program, conducted by experienced priests, includes special prayers for your family and friends, allowing you to gain spiritual benefits.',
    highlights: ['Conducted by experienced priests', 'Special prayers for your family and friends'],
    image: 'asset:pexels-photo-34056594-1024x682.jpeg',
    showOnHome: false,
  },
  {
    title: 'Marriage & Other Important Rites',
    shortDescription:
      'Conducting marriages and other important rites is one of our primary services. We perform all your marriage ceremonies traditionally and religiously.',
    description:
      'Conducting marriages and other important rites is one of our primary services. We perform all your marriage ceremonies traditionally and religiously. Under the supervision of Pandit Subodh Shastri Ji, each process is carried out meticulously.',
    highlights: [],
    image: 'asset:pexels-photo-35021779-1024x682.jpeg',
    showOnHome: false,
  },
  {
    title: 'Peace Havan & Other Religious Services',
    shortDescription:
      'We also offer the facility for rituals and ceremonies on birthdays and other special occasions.',
    description:
      'We also offer the facility for rituals and ceremonies on birthdays and other special occasions. These rituals are crucial for enhancing prosperity and happiness in your life. We meticulously carry out all rituals according to your suggestions.',
    highlights: ['Birthdays', 'Other special occasions'],
    image: 'asset:pexels-photo-13042375.jpeg',
    showOnHome: false,
  },
];

export const awards = [
  { title: 'Award presented by actor Gulshan Grover', description: 'Actor Gulshan Grover giving an award to Pt. Shastri Ji.', image: 'asset:WhatsApp-Image-2026-04-05-at-1.30.13-AM.jpeg' },
  { title: 'Jyotish Ratna', description: '', image: 'asset:WhatsApp-Image-2026-04-05-at-1.41.26-AM-790x1024.jpeg' },
  { title: 'Brahm Gaurav Puraskar', description: '', image: 'asset:WhatsApp-Image-2026-04-05-at-1.41.26-AM-1-751x1024.jpeg' },
  { title: 'Trophy Master', description: '', image: 'asset:WhatsApp-Image-2026-04-05-at-1.41.26-AM-2-902x1024.jpeg' },
  { title: 'Guru Gorakh Nath Samman', description: '', image: 'asset:WhatsApp-Image-2026-04-05-at-1.41.27-AM-757x1024.jpeg' },
  { title: 'Jyotish Maharathi Samman', description: '', image: 'asset:WhatsApp-Image-2026-04-05-at-1.41.27-AM-1-906x1024.jpeg' },
  { title: 'India Top 10 Award', description: '', image: 'asset:WhatsApp-Image-2026-04-05-at-1.41.28-AM-606x1024.jpeg' },
  { title: 'Astro Platinum Award', description: '', image: 'asset:WhatsApp-Image-2026-04-05-at-1.41.28-AM-1-847x1024.jpeg' },
  { title: 'International Summit', description: '', image: 'asset:WhatsApp-Image-2026-04-05-at-1.41.28-AM-2-671x1024.jpeg' },
];

export const testimonials = [
  {
    name: 'Seema Sharma',
    content: 'Pandit Subodh Shastri Ji conducted a wonderful ritual for our family. The entire process was completed with simplicity and reverence. We are very happy!',
  },
  {
    name: 'Rajesh Kumar',
    content: 'My experience with Pandit Ji was unforgettable. His knowledge and experience gave us great satisfaction. I recommend his services to everyone.',
  },
];

export const gayaPlaces = [
  {
    name: 'Vishnupad Temple',
    image: 'asset:vishnupad_temple-1024x745.webp',
    description:
      'Located on the banks of the Falgu River in Gaya, Bihar, Vishnupad Temple is a famous Hindu pilgrimage site dedicated to Lord Vishnu. Constructed by Rani Ahilyabai Holkar in 1787, this temple features a solid rock carving of Vishnu’s foot (Dharmashila) measuring 40 centimeters. It is a major site for Pind Daan (rituals performed for ancestors).',
    facts: [
      { label: 'Significance', text: 'It is one of the holiest pilgrimage sites for Hindus, where Pind Daan (final rites) are performed to liberate ancestors from the cycle of rebirth.' },
    ],
  },
  {
    name: 'Falgu River (Niranjana)',
    image: 'asset:falgu-nadi-1024x676.jpg',
    description:
      'The Falgu River located in Gaya, Bihar is considered holy as it originates from the confluence of the Lilajan and Mohana rivers. The river mostly flows beneath a wide sandy bed throughout most of the year and holds significant importance for Hindu, Buddhist, and Jain pilgrims who come here for Pind Daan near Vishnupad Temple.',
    facts: [
      { label: 'Rituals', text: 'The area along the riverbank, especially near Vishnupad Temple, serves as a prominent spot for praying for ancestral liberation.' },
    ],
  },
  {
    name: 'Pretshila',
    image: 'asset:pretshila-1024x768.avif',
    description:
      'It is believed that offerings made here help souls attain liberation from the cycle of rebirth, especially those who died prematurely or accidentally. A temple dedicated to Yama Raj (the god of death) stands on this hill. Pilgrims first bathe in the sacred Brahma Kund located at its base.',
    facts: [
      { label: 'Structure', text: 'Visitors must climb 676 steps to reach the temple situated at the top of this hill.' },
    ],
  },
  {
    name: 'Akshay Vat',
    image: 'asset:gaya_vat.jpg',
    description:
      'Akshaya Vat (also known as Gayavat) is a very ancient and venerated banyan tree located near the Mangla Gauri temple in Gaya city of Bihar. According to mythology, Sita Mata had blessed it to be immortal, due to which its leaves never fall.',
    facts: [
      { label: 'Significance', text: 'Located near the Vishnupad temple, this tree is considered very sacred in Hinduism for Pindadaan and Shradh Karma during Pitru Paksha.' },
      { label: 'Mythological belief', text: 'According to folklore, it has existed here since the time of Rama-Sita’s exile. It is said that Mother Sita had given this banyan tree the boon of eternal life.' },
      { label: 'Recognition', text: 'Devotees pray here for the peace of the souls of their ancestors and consider it a symbol of eternal blessings.' },
    ],
  },
  {
    name: 'Sita Kund',
    image: 'asset:Sita-Kund-Gaya-Temple-1024x576.webp',
    description:
      'Sita Kund, located in Gaya, is a holy pilgrimage site on the eastern bank of the Falgu river, opposite the Vishnupad temple, where Sita Mata offered pind to King Dashrath. This is a small ancient temple, which is a witness to the tales of the Ramayana period and is specially visited by devotees during Pitru Paksha.',
    facts: [
      { label: 'Historical significance', text: 'It is believed that Sita had bathed here and donated the pind of her father-in-law King Dashrath in the sand here, which later became famous as ‘Gupta Ganga’.' },
      { label: 'Location', text: 'It is located on the other side of the Phalgu river, just opposite the Vishnupad temple.' },
      { label: 'Place of worship', text: 'Inside the temple there is a statue of Mother Sita and a hand holding the pind of King Dasharatha.' },
      { label: 'Worship', text: 'On the occasion of Pitru Paksha and other religious occasions, people bathe here with holy water and offer prayers.' },
    ],
  },
  {
    name: 'Mangla Gauri Mandir',
    image: 'asset:mangla-gauri-gaya-shaktipeeth.jpg',
    description:
      'Mangala Gauri Temple, located in Gaya, Bihar, is an extremely ancient and famous Hindu temple, which is considered to be one of the eighteen Mahashakti Peethas. It is located on the Mangalagauri hill (Bhasmakut mountain). According to the belief, the chest of Mata Sati had fallen here, so this place is the center of power, nutrition and well-being. This place is mainly famous for the resolution of marital disputes, prayers for a happy life and procreation.',
    facts: [
      { label: 'Location', text: 'Gaya, Bihar (at a distance of about 1 km from Vishnupad Temple).' },
      { label: 'Significance', text: 'It is one of the 18 Mahashakti Peethas. Goddess Sati is worshipped here in the form of Mangala Gauri (Parvati).' },
      { label: 'Time of visit', text: 'From 6:00 am to 8:00 pm (approx.).' },
      { label: 'Features', text: 'Maa Mangala Gauri is considered to be the Goddess of happiness and prosperity.' },
      { label: 'History', text: 'The present temple structure is believed to be of the 15th century.' },
      { label: 'Mentioned in the Puranas', text: 'The sacred place finds mention in the Padma Purana, Vayu Purana, Agni Purana and Devi Bhagavata Purana.' },
      { label: 'Worship', text: 'Maa Durga is worshipped thrice a day, morning and night.' },
      { label: 'Access', text: 'One has to climb stairs to reach the temple.' },
      { label: 'Other temples', text: 'Temples of Kali, Ganesha, Hanuman and Shiva are also present in the temple complex.' },
    ],
  },
  {
    name: 'Brahmayoni Hill',
    image: 'asset:brahmyoni.jpg',
    description:
      'Brahmayoni Hill (or Brahmajuni) is a prominent and historically significant hill in Gaya district, Bihar, India, close to the Phalgu River and the Vishnupad Temple. It is sacred to both Hindus and Buddhists, with a temple to Brahma, a Shiva temple, and the site where the Buddha gave the Agni Upadesha (Adittapariya Sutra).',
    facts: [
      { label: 'Significance', text: 'Known as Gayasisa in Buddhist texts, this place is where the Buddha preached to a thousand fire-worshipping ascetics, leading them to enlightenment.' },
      { label: 'Access', text: 'To reach the summit, visitors will have to climb about 1,000 stone steps (or 440 depending on the route), from where a panoramic view of Gaya is seen.' },
      { label: 'Importance in Hinduism', text: 'It is a part of the Pitru Paksha Mela pilgrimage, where devotees offer pind (funeral offerings).' },
      { label: 'Geography', text: 'It is listed as one of the major hills of Gaya district, often mentioned along with the Pretshila and Ramshila hills.' },
      { label: 'Protection', text: 'According to the List of State Protected Monuments in Bihar, this hill is classified as a State Protected Monument in Bihar.' },
    ],
  },
];

/** Images that should be in the media library even if not referenced above. */
export const extraMedia = ['pexels-photo-30679068-683x1024.jpeg'];
