import {
  FOUNDED_YEAR,
  donation,
  donationAllocations,
  heroImages,
  homelessWelfareProgram,
  impactCards,
  impactStats,
  impactVideo,
  leadership,
  navLinks,
  needyWelfareProgram,
  programsOverview,
  siteInfo,
} from './siteContent';
import { PROGRAMME_CATEGORIES } from './shelterCategories';
import { emergencyCareProgramme } from './emergencyCareData';
import { fromPlainText } from './richText';

export const CMS_DOC_IDS = [
  'global',
  'home',
  'programs',
  'impact',
  'story',
  'events',
  'shelters',
  'donate',
  'join',
  'contact',
  'legal',
];

export const CMS_TAGS = {
  global: 'cms-global',
  home: 'cms-home',
  programs: 'cms-programs',
  impact: 'cms-impact',
  story: 'cms-story',
  events: 'cms-events',
  shelters: 'cms-shelters',
  donate: 'cms-donate',
  join: 'cms-join',
  contact: 'cms-contact',
  legal: 'cms-legal',
};

const DEFAULT_FOOTER_LINKS = [
  { id: 'home', name: 'Home', href: '/', visible: true },
  { id: 'our-story', name: 'Our Story', href: '/our-story', visible: true },
  { id: 'events', name: 'Events', href: '/events', visible: true },
  { id: 'join-us', name: 'Join Us', href: '/join-us', visible: true },
  { id: 'donate', name: 'Donate Us', href: '/donate', visible: true },
  { id: 'contact', name: 'Contact', href: '/contact', visible: true },
];

export const DEFAULT_GLOBAL = {
  name: siteInfo.name,
  tagline: siteInfo.tagline,
  motto: siteInfo.motto,
  foundedYear: FOUNDED_YEAR,
  logo: siteInfo.logo,
  phone: siteInfo.phone,
  whatsapp: siteInfo.whatsapp,
  whatsappDisplay: siteInfo.whatsappDisplay,
  email: siteInfo.email,
  shortAddress: siteInfo.shortAddress,
  address: [...siteInfo.address],
  mapUrl: siteInfo.mapUrl,
  officeHours: siteInfo.officeHours,
  socials: siteInfo.socials.map((s, idx) => ({
    id: `social-${idx + 1}`,
    ...s,
  })),
  donation: {
    upiId: donation.upiId,
    qrImage: donation.qrImage || '',
    payeeName: donation.payeeName,
    bank: { ...donation.bank },
    allocations: donationAllocations.map((a, idx) => ({
      id: `alloc-${idx + 1}`,
      ...a,
    })),
  },
  header: {
    ctaLabel: 'Join Us',
    ctaHref: '/join-us',
    links: navLinks.map((link, idx) => ({
      id: `nav-${idx + 1}`,
      name: link.name,
      href: link.href,
      visible: true,
    })),
  },
  footer: {
    description: `Serving since ${FOUNDED_YEAR}. We rescue homeless people from the streets, care for them in our shelters, and take healthcare to families who cannot reach it.`,
    quickLinksTitle: 'Quick Links',
    contactTitle: 'Contact Us',
    copyrightText: 'Helping Hearts NGO. All Rights Reserved.',
    links: DEFAULT_FOOTER_LINKS,
  },
};

export const DEFAULT_HOME = {
  hero: {
    titlePrefix: 'Every Heart',
    titleLine2: 'Deserves a',
    titleHighlight: 'Loving Home.',
    tagline: siteInfo.tagline,
    subtitle: `Since ${FOUNDED_YEAR} we have rescued homeless people from the streets, given them shelter and care, and taken healthcare to lakhs of families across Coimbatore.`,
    primaryCtaLabel: 'Donate Us',
    primaryCtaHref: '/donate',
    secondaryCtaLabel: 'Join Us',
    secondaryCtaHref: '/join-us',
    badgeValue: '265',
    badgeLabel: 'Rescued From Streets',
    backgroundImage: heroImages.background,
    primaryImage: heroImages.primary,
    secondaryImage: heroImages.secondary,
  },
  impactCards: impactCards.map((card, idx) => ({
    id: `pillar-${idx + 1}`,
    ...card,
  })),
  motto: {
    eyebrow: 'Our Motto',
    text: siteInfo.motto,
    tagline: siteInfo.tagline,
    footnote: `Built by students, sustained by volunteers, and running since ${FOUNDED_YEAR}.`,
    ctaLabel: 'Read Our Story',
    ctaHref: '/our-story',
  },
  programsTeaser: {
    eyebrow: 'Our Programs',
    title: 'What We Do',
    ctaLabel: 'Learn More',
    homelessTitle: homelessWelfareProgram.title,
    homelessDescription: homelessWelfareProgram.description,
    needyTitle: needyWelfareProgram.title,
    needyDescription: needyWelfareProgram.description,
  },
  programsPage: {
    eyebrow: programsOverview.eyebrow,
    title: programsOverview.title,
    description: programsOverview.description,
    homelessEyebrow: 'Homeless Welfare Programme',
    homelessTitle: homelessWelfareProgram.title,
    homelessDescription: homelessWelfareProgram.description,
    needyEyebrow: 'Public Healthcare Access',
    needyTitle: needyWelfareProgram.title,
    needyDescription: needyWelfareProgram.description,
  },
  video: {
    title: impactVideo.title,
    subtitle: impactVideo.subtitle,
    youtubeId: impactVideo.youtubeId,
  },
  volunteerCta: {
    titlePrefix: 'Want to be a part of our',
    titleHighlight: 'Family?',
    description:
      "Join our vibrant community of volunteers or support us financially. Share your time, skills, or love to make a real difference in someone's life today.",
    primaryCtaLabel: 'Join Us Now',
    primaryCtaHref: '/join-us',
    secondaryCtaLabel: 'Donate Us',
    secondaryCtaHref: '/donate',
  },
  customSections: [],
};

export const DEFAULT_PROGRAMS_PAGE = {
  header: {
    eyebrow: programsOverview.eyebrow,
    title: programsOverview.title,
    description: programsOverview.description,
  },
  whatWeDo: {
    eyebrow: 'How We Serve Every Day',
    title: 'What We Do',
    subtitle:
      'Three frontline operational pillars guiding every street rescue, hospital visit, and daily care routine across our homes.',
    rescueHelpline: {
      tabLabel: 'Rescue & Helpline',
      stepLabel: '01',
      title: 'Rescue & Helpline',
      headline: 'Every Life Deserves Care, Dignity and Shelter',
      paragraphs: [
        'We are committed to supporting homeless, abandoned, destitute, elderly, and vulnerable individuals in and around Coimbatore District.',
        'Many people living on the streets are in urgent need of food, medical attention, emotional support, rehabilitation, and safe shelter. Through our rescue and support initiatives, we aim to connect these individuals with the care and assistance they deserve.',
      ],
      helpHeading: 'How You Can Help',
      helpDescription:
        'If you come across a homeless or helpless person in need of assistance, please inform Helping Hearts. Share their location and basic details so that the appropriate support and rescue assistance can be coordinated.',
      focusHeading: 'Our efforts focus on:',
      focusPoints: [
        'Identifying and rescuing homeless and abandoned individuals.',
        'Coordinating medical assistance and emergency support.',
        'Facilitating food, clothing, and essential supplies.',
        'Connecting vulnerable individuals with safe shelter and rehabilitation services.',
        'Supporting elderly people and individuals in distress.',
      ],
      helplineLabel: 'Emergency Helpline Number',
      helplineNumber: '+91 6374 713 767',
      quote: '“Be the Reason Someone Finds Hope”',
      closingNote:
        'Your timely information and support can make a life-changing difference. If you notice someone living on the streets without basic necessities or in a vulnerable condition, do not ignore them.',
      impactTitle: 'IMPACT',
      impactRows: [
        { id: 'fy-23-24', period: 'FY 23-24', count: '176' },
        { id: 'fy-24-25', period: 'FY 24-25', count: '1,246' },
        { id: 'fy-25-26', period: 'FY 25-26', count: '265' },
      ],
      impactTotalLabel: 'TOTAL',
      impactTotalValue: '1,687',
      photos: [
        { id: 'rh-photo-1', url: '', caption: 'Street Rescue & Helpline Response' },
        { id: 'rh-photo-2', url: '', caption: 'Coordinating Emergency Care & Shelter' },
      ],
    },
    integratedHealthcare: {
      tabLabel: 'Integrated Healthcare',
      stepLabel: '02',
      title: 'Integrated Healthcare',
      headline: 'Continuous Hospital Care with Dignity & Respect',
      paragraphs: [
        'Helping Hearts is committed to providing continuous healthcare support to homeless and vulnerable individuals. Our Integrated Healthcare Team regularly accompanies beneficiaries to hospitals for Master Health Check-ups, medical consultations, health reviews, and follow-up treatments.',
        'We coordinate with doctors and healthcare institutions to ensure timely diagnosis, appropriate treatment, medication monitoring, and continuous health assessments.',
        'Our mission is to bridge the healthcare gap by ensuring that every individual receives quality medical care with dignity, compassion, and respect.',
      ],
      statValue: '462',
      statLabel: 'Hospital Visits Facilitated',
      statPeriod: 'From April 2026 to December',
      statHighlightText:
        'Our Integrated Healthcare Team has facilitated 462 hospital visits from April 2026 to December.',
      photos: [
        { id: 'ih-photo-1', url: '', caption: 'Hospital Accompaniment & Health Check-ups' },
      ],
    },
    dietSanitation: {
      tabLabel: 'Diet & Sanitation',
      stepLabel: '03',
      title: 'Diet & Sanitation',
      headline: 'Nourishment, Safe Water & Hygienic Living',
      paragraphs: [
        'Our team is committed to ensuring proper nutrition, personal hygiene and a clean-living environment for homeless and vulnerable individuals across our shelters. We provide nutritious meals, safe drinking water and essential hygiene facilities while maintaining clean surroundings, hygienic washrooms and proper sanitation practices.',
        'Our aim is to prevent illness, promote healthy living and ensure that every individual lives with dignity, care and respect.',
      ],
      quote: '“Nourishing Lives, Promoting Hygiene, Restoring Dignity.”',
      photos: [
        { id: 'ds-photo-1', url: '', caption: 'Daily Nutritious Shelter Meals' },
        { id: 'ds-photo-2', url: '', caption: 'Clean Drinking Water & Hygiene Care' },
        { id: 'ds-photo-3', url: '', caption: 'Clean Living Environment & Sanitation' },
      ],
    },
  },
  homeless: {
    eyebrow: 'Homeless Welfare Programme',
    title: homelessWelfareProgram.title,
    description: homelessWelfareProgram.description,
    pathwaysHeading: 'How We Deliver',
    pathwaysSubtitle:
      'Four focused care pathways supporting homeless and vulnerable individuals from crisis rescue through dignified independent living.',
  },
  needy: {
    eyebrow: 'Public Healthcare Access',
    title: needyWelfareProgram.title,
    description: needyWelfareProgram.description,
  },
  customSections: [],
};

export const DEFAULT_IMPACT = {
  title: 'Our Impact So Far',
  subtitle: 'Every number here is a person our volunteers reached.',
  storyTitle: 'What We Have Achieved',
  storySubtitle: 'Figures from across our rescue, shelter and healthcare programmes.',
  donateTitle: 'What Your Gift Has Already Done',
  donateSubtitle: 'These are the figures behind the work your donation funds.',
  stats: impactStats.map((stat, idx) => ({
    id: `stat-${stat.year || idx + 1}`,
    label: stat.label,
    value: stat.value,
    icon: stat.icon || 'fa-solid fa-calendar-check',
  })),
  rescueBreakdown: {
    total: homelessWelfareProgram.rescueBreakdown.total,
    label: 'Rescued From Streets',
    detail: homelessWelfareProgram.rescueBreakdown.detail,
    byGender: homelessWelfareProgram.rescueBreakdown.byGender.map((g) => ({ ...g })),
    byCategory: homelessWelfareProgram.rescueBreakdown.byCategory.map((c) => ({ ...c })),
  },
};

const DEFAULT_STORY_HISTORY_TEXT = `Our team Helping Hearts emerged in the year ${FOUNDED_YEAR} by a cluster of passionate college students, and it has now grown into a dedicated humanitarian organisation serving across Tamil Nadu.

Energetic engineering pupils in full swing got together to work for the cause of society. It's a story of how the techies have transcended boundaries to help the poor and the needy. Life was much more than academics for us.

We gradually roped in like-minded students from many colleges and actively supported the welfare of our society. Thus was born the Helping Hearts Organization. Our team's greatest strength is the consistent support and untiring efforts of the youth.`;

export const DEFAULT_STORY = {
  header: {
    eyebrow: `Since ${FOUNDED_YEAR}`,
    title: 'Our Story',
    description:
      'A group of engineering students decided life was about more than academics. Years later, Helping Hearts is still run on the energy of young volunteers.',
  },
  history: {
    eyebrow: 'How It Began',
    titlePrefix: 'Techies who',
    titleHighlight: 'transcended boundaries.',
    body: fromPlainText(DEFAULT_STORY_HISTORY_TEXT),
    image: heroImages.primary,
    yearsLabel: 'Years of Service',
  },
  mission: {
    title: 'Our Mission',
    text: 'To rescue homeless individuals in distress, restore their dignity through comprehensive shelter and psychiatric rehabilitation, and expand accessible healthcare support for vulnerable families.',
  },
  vision: {
    title: 'Our Vision',
    text: 'A compassionate society where no vulnerable individual is left behind on the streets and every person receives loving care, dignity, and an opportunity for lasting self-reliance.',
  },
  motto: {
    eyebrow: 'Our Motto',
    text: siteInfo.motto,
    tagline: siteInfo.tagline,
  },
  workSectionTitle: 'The Work Itself',
  leadershipTitle: 'Who Runs Helping Hearts',
  leadership: {
    founder: { ...leadership.founder, photo: '' },
    trustees: leadership.trustees.map((t, idx) => ({
      id: `trustee-${idx + 1}`,
      ...t,
      photo: '',
    })),
  },
  valuesTitle: 'What We Stand For',
  values: [
    {
      id: 'val-1',
      icon: 'fa-solid fa-hand-holding-heart',
      title: 'Any Social Cause',
      description:
        'We are not tied to one narrow programme. If a cause will make a real difference to many lives, we extend our support to it.',
    },
    {
      id: 'val-2',
      icon: 'fa-solid fa-face-smile',
      title: 'Love and Affection First',
      description:
        'Our aim is to shower love and affection on the hopeless, the helpless and the gifted people around us — and to see a great smile on their faces.',
    },
    {
      id: 'val-3',
      icon: 'fa-solid fa-users-rays',
      title: 'Powered by Youth',
      description:
        'Our greatest strength is the consistent support and untiring efforts of young volunteers, exactly as it was on day one.',
    },
  ],
  ctaLabel: 'Become a Volunteer',
  ctaHref: '/join-us',
  customSections: [],
};

export const DEFAULT_EVENTS_PAGE = {
  header: {
    eyebrow: 'Moments Together',
    title: 'Our Events',
    description:
      'Celebrations, medical camps, and donation drives — every gathering is a step towards a kinder community.',
  },
  sectionTitle: 'All Events',
  sectionSubtitle:
    "Browse through the milestones we've achieved together with our volunteers, donors, and well-wishers.",
  customSections: [],
};

export const DEFAULT_SHELTERS_PAGE = {
  header: {
    eyebrow: 'Homes of Hope',
    title: 'Our Care Shelters',
    description:
      'Discover the safe havens we operate. Each shelter is designed to provide care, comfort, and a loving environment for those who need it most.',
  },
  sectionTitle: 'Every Home Tells a Story',
  sectionSubtitle:
    'Dedicated staff, warm meals, and round-the-clock care across all of our locations in and around Coimbatore.',
  customSections: [],
};

export const DEFAULT_DONATE_PAGE = {
  header: {
    eyebrow: 'Every Rupee Counts',
    title: 'Donate Us',
    description:
      'Love you give might help somebody live. Your gift pays for street rescues, the running of our shelters, and healthcare that reaches families who cannot afford it.',
  },
  readyCard: {
    title: 'Ready to make a difference?',
    description:
      'Donating takes under a minute. Share a few details, scan our UPI QR code, and your gift goes straight into the work, no middlemen, no processing fees taken out.',
    securityNote:
      'No payment gateway, no card details and you pay directly from your own UPI app.',
  },
  allocationsTitle: 'Where Your Money Goes',
  allocationsSubtitle:
    'We keep administration lean so that the overwhelming majority of every donation reaches our residents directly.',
  howItWorksTitle: 'How Donating Works',
  steps: [
    {
      id: 'dstep-1',
      number: '01',
      title: 'Share your details',
      description:
        'Click Donate Now and fill in your name, contact, and the amount. This lets us issue your receipt.',
    },
    {
      id: 'dstep-2',
      number: '02',
      title: 'Scan our QR code',
      description:
        'We show you our UPI QR code. Scan it with Google Pay, PhonePe, Paytm, or any UPI app and pay directly.',
    },
    {
      id: 'dstep-3',
      number: '03',
      title: 'Send us the reference',
      description:
        'Share the payment screenshot or UPI reference with our office so we can confirm it against our statement.',
    },
    {
      id: 'dstep-4',
      number: '04',
      title: 'Receive your receipt',
      description:
        'Once confirmed, we email your receipt and tell you where your gift went.',
    },
  ],
  safetyHeading: 'Please donate safely',
  closingCta: {
    titlePrefix: 'Give what you can,',
    titleHighlight: 'today.',
    description:
      'No amount is too small. Since 2009 this work has been kept going by ordinary people who each gave a little, and by volunteers who gave their time.',
    primaryLabel: 'Donate Now',
    secondaryLabel: 'Volunteer Instead',
    secondaryHref: '/join-us',
  },
  customSections: [],
};

export const DEFAULT_JOIN_PAGE = {
  header: {
    eyebrow: 'Become a Volunteer',
    title: 'Join Us',
    description:
      "Our team's greatest strength is the consistent support and untiring efforts of the youth. Whatever you can offer — an hour a month or a skill we badly need — there is a place for you here.",
  },
  reasons: [
    {
      id: 'reason-1',
      icon: 'fa-solid fa-users-rays',
      title: 'Students Started This',
      description: `Helping Hearts was begun in ${FOUNDED_YEAR} by engineering students who decided life was more than academics. Young volunteers are still our greatest strength.`,
    },
    {
      id: 'reason-2',
      icon: 'fa-solid fa-hand-holding-heart',
      title: 'Be There On the Ground',
      description:
        'Join a street rescue drive, help at a health camp, spend an afternoon with our residents. This is hands-on work, not paperwork.',
    },
    {
      id: 'reason-3',
      icon: 'fa-solid fa-graduation-cap',
      title: 'Share Any Skill',
      description:
        'Medical, photography, accounts, driving, cooking, social media — we extend our support to any cause, so almost any skill finds a use.',
    },
  ],
  howItWorksTitle: 'How It Works',
  howItWorksSubtitle:
    'We keep the process simple, but we do take safeguarding seriously — our residents depend on it.',
  steps: [
    {
      id: 'jstep-1',
      number: '01',
      title: 'Fill in the form',
      description:
        'Tell us who you are, how you would like to help, and when you are free.',
    },
    {
      id: 'jstep-2',
      number: '02',
      title: 'We call you',
      description:
        'A coordinator gets in touch to understand your interests and answer your questions.',
    },
    {
      id: 'jstep-3',
      number: '03',
      title: 'Visit and induct',
      description:
        'Come and see a home, meet the staff, and go through our code of conduct and safeguarding practices.',
    },
    {
      id: 'jstep-4',
      number: '04',
      title: 'Start volunteering',
      description:
        'We match you to a home and a schedule that works for both sides.',
    },
  ],
  formHeading: 'Volunteer Sign-Up',
  formSubtitle:
    'Fill this in and a coordinator will contact you. There is no obligation, and you can change your mind at any point.',
  goodToKnowTitle: 'Good to know',
  goodToKnowPoints: [
    'Volunteering with us is unpaid and entirely voluntary.',
    'You must be 18 or older to volunteer on our premises.',
    'Photographing or filming residents needs our written permission, every time.',
  ],
  talkBoxTitle: 'Rather talk first?',
  talkBoxDescription:
    'Call us during office hours and ask anything — there is no form to fill in before you do.',
  giveBoxTitle: 'Prefer to give instead?',
  giveBoxDescription:
    'If time is tight, a donation goes just as far. It funds street rescues, our shelters, and our health camps.',
  giveBoxCtaLabel: 'Donate Us',
  customSections: [],
};

export const DEFAULT_CONTACT = {
  header: {
    eyebrow: "We'd Love To Hear From You",
    title: 'Contact Us',
    description:
      'Whether you want to volunteer, donate, or simply learn more about our homes — reach out and our team will get back to you.',
  },
  formHeading: 'Send Us a Message',
  formSubheading:
    'Fill in the form below and our team will respond as soon as possible.',
  talkBox: {
    heading: 'Prefer to talk?',
    description:
      'Our coordinators are happy to walk you through our homes, volunteering options, and how donations are used.',
  },
  socialBox: {
    heading: 'Follow Our Journey',
    description: 'See daily updates from our shelters and events.',
  },
  customSections: [],
};

export const DEFAULT_PRIVACY_SECTIONS = [
  {
    heading: 'Information We Collect',
    body: [
      'We only collect information that we genuinely need. Depending on how you interact with us, this may include:',
      {
        list: [
          'Contact details you give us voluntarily — your name, email address, phone number, and postal address — for example when you submit our contact form, enquire about volunteering, or make a donation.',
          'Donation records, including the amount, date, and mode of payment, which we are required to maintain for accounting and audit purposes.',
          'Volunteer information, such as your areas of interest, availability, and any details you choose to share in support of your application.',
          'Correspondence, including emails, messages, and notes from phone calls, so that we can respond to you properly.',
          'Technical information collected automatically by our hosting and analytics providers, such as your IP address, browser type, device type, referring page, and the pages you viewed.',
        ],
      },
      'Your PAN, collected on the donation form. Indian tax law requires it for us to issue a valid donation receipt, so it is the one government identifier we ask for. It is used for receipts and statutory filings only — never for anything else, and never shared with other donors or third parties.',
      'We do not ask for, and request that you never send us, any other sensitive information such as caste, religious belief, medical history, Aadhaar, or passport details.',
    ],
  },
  {
    heading: 'How We Use Your Information',
    body: [
      'We use the information described above only for the purposes for which it was given, namely to:',
      {
        list: [
          'Respond to your enquiries, requests, and messages.',
          'Process and acknowledge your donation, and issue receipts.',
          'Assess and coordinate volunteering opportunities.',
          'Send you updates about our shelters, events, and appeals — where you have asked to receive them.',
          'Maintain accurate accounting, statutory, and audit records as required by Indian law.',
          'Understand how our website is used so that we can improve it.',
          'Protect our organisation, our residents, and our supporters against fraud or misuse.',
        ],
      },
      'We will not use your information for any materially different purpose without first informing you.',
    ],
  },
  {
    heading: 'Donations and Payment Information',
    body: [
      'We do not use a third-party payment gateway, and no payment is ever processed on this website. Donations are made by direct UPI transfer: we display our QR code, and you pay from your own UPI app — Google Pay, PhonePe, Paytm, or any other — entirely outside this website.',
      'This means we never see, collect, request, or store any payment credential. We hold no card numbers, no CVV codes, no UPI PIN, no OTPs, and no net-banking passwords, because none of them are ever entered here.',
      'Please never share your card details, OTPs, UPI PIN, or banking passwords with anyone claiming to represent Helping Hearts, whether by phone, email, or message. We will never ask for them.',
    ],
  },
  {
    heading: 'Volunteer Information',
    body: [
      'When you sign up through our Join Us page we collect your name, email address, phone number, city, the kind of help you would like to offer, your availability, and anything else you choose to tell us.',
      'We do not add volunteers to donation appeals without their agreement, and we do not pass volunteer details to any other organisation. If you decide not to proceed, or you stop volunteering, you can ask us to delete your record.',
    ],
  },
  {
    heading: 'Photographs, Video, and Stories',
    body: [
      'Photographs and videos of our homes, events, and activities are central to explaining our work. We treat the people in them with care:',
      {
        list: [
          'We seek consent before photographing residents, and we honour a refusal without question or consequence.',
          'We do not publish the full name, address, medical condition, or family circumstances of anyone in our care.',
          'If you or a family member appears in a photograph on this website and you would like it removed, contact us and we will take it down.',
        ],
      },
    ],
  },
  {
    heading: 'Sharing, Retention, and Your Rights',
    body: [
      'We do not sell, rent, trade, or lease your personal information to anyone. We keep personal information only for as long as we have a reason to or as required by Indian tax and accounting law.',
      `To request access, correction, or deletion of your personal information, write to us at ${siteInfo.email} or use the contact details below.`,
    ],
  },
];

export const DEFAULT_TERMS_SECTIONS = [
  {
    heading: 'About Us',
    body: [
      `Helping Hearts is a registered non-profit organisation founded in ${FOUNDED_YEAR} by a group of college students in Coimbatore. We rescue homeless people from the streets, run shelters and care centres across districts, and operate public healthcare access projects. Our registered office is at ${siteInfo.address[0]} ${siteInfo.address[1]}.`,
      `You can reach us on ${siteInfo.phone}, on WhatsApp at ${siteInfo.whatsappDisplay}, or at ${siteInfo.email} during our office hours, ${siteInfo.officeHours}.`,
    ],
  },
  {
    heading: 'Use of This Website',
    body: [
      'You may use this website to learn about our work, view our shelters and events, contact us, volunteer, and donate. You agree to use it lawfully and respectfully, and not to misuse forms, scrape data, or reproduce resident photographs without written authorisation.',
    ],
  },
  {
    heading: 'Donations & Payments',
    body: [
      'All donations to Helping Hearts are voluntary and applied to our charitable objectives. We do not use a third-party payment gateway; donations are made directly through your UPI app or authorised bank transfer.',
      'Because donations are voluntary contributions, they are generally non-refundable once receipted, though genuine errors will be reviewed promptly upon contacting our office.',
    ],
  },
  {
    heading: 'Volunteering',
    body: [
      'Volunteering is unpaid and voluntary. Volunteers must follow our code of conduct and protect the dignity and privacy of all residents at all times.',
    ],
  },
  {
    heading: 'Governing Law and Changes',
    body: [
      'These Terms & Conditions are governed by the laws of India, with jurisdiction in Coimbatore, Tamil Nadu. We may update these terms periodically and publish the revised version with an updated date.',
    ],
  },
];

/**
 * Converts structured legal intro + sections into a Tiptap ProseMirror doc
 * so admins can edit the full document seamlessly in RichTextEditor.
 */
export function legalSectionsToRichDoc(intro = [], sections = []) {
  const content = [];

  for (const para of intro) {
    if (para && para.trim()) {
      content.push({
        type: 'paragraph',
        content: [{ type: 'text', text: para }],
      });
    }
  }

  for (const section of sections) {
    if (section.heading) {
      content.push({
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: section.heading,
            marks: [{ type: 'bold' }],
          },
        ],
      });
    }

    for (const block of section.body || []) {
      if (typeof block === 'string') {
        content.push({
          type: 'paragraph',
          content: [{ type: 'text', text: block }],
        });
      } else if (block && Array.isArray(block.list)) {
        content.push({
          type: 'bulletList',
          content: block.list.map((item) => ({
            type: 'listItem',
            content: [
              {
                type: 'paragraph',
                content: [{ type: 'text', text: item }],
              },
            ],
          })),
        });
      }
    }
  }

  return content.length > 0
    ? { type: 'doc', content }
    : { type: 'doc', content: [{ type: 'paragraph' }] };
}

export const DEFAULT_LEGAL = {
  privacyPolicy: {
    eyebrow: 'Your Trust Matters',
    title: 'Privacy Policy',
    description:
      'How we collect, use, and safeguard the information of our donors, volunteers, visitors, and the residents of our homes.',
    lastUpdated: '23 September 2026',
    intro: [
      'Helping Hearts is committed to protecting the privacy of everyone who supports our work — donors, volunteers, well-wishers, and the people we rescue and shelter.',
      'This Privacy Policy explains what information we collect through this website and our offline activities, why we collect it, how we look after it, and the choices you have. By using this website you agree to the practices described here.',
    ],
    sections: DEFAULT_PRIVACY_SECTIONS,
    richBody: null,
  },
  terms: {
    eyebrow: 'Please Read Carefully',
    title: 'Terms & Conditions',
    description:
      'The terms that govern your use of this website, your donations, and volunteering with Helping Hearts.',
    lastUpdated: '23 September 2026',
    intro: [
      `These Terms & Conditions govern your use of this website and any donation, volunteering, or other interaction you have with Helping Hearts, a non-profit organisation based in Coimbatore, Tamil Nadu, India, serving since ${FOUNDED_YEAR}.`,
      'Please read them carefully. By browsing this website, submitting a form, donating, or volunteering, you confirm that you have read, understood, and accepted these terms. If you do not agree with them, please do not use this website.',
    ],
    sections: DEFAULT_TERMS_SECTIONS,
    richBody: null,
  },
  customSections: [],
};

/**
 * Default Programs seeded into the `programs` Firestore collection:
 * - 4 Homeless Welfare Care Pathways (emergency-care, mid-term, long-term, livelihood)
 * - 5 Needy Welfare Healthcare Initiatives
 */
export const DEFAULT_PROGRAMS = [
  {
    id: 'emergency-care',
    slug: 'emergency-care',
    category: 'welfare_of_homeless',
    order: 1,
    step: '01',
    title: emergencyCareProgramme.title,
    shortTitle: 'Emergency Care',
    badge: 'Frontline Crisis Intervention',
    icon: 'fa-solid fa-truck-medical',
    tone: 'red',
    tagline: emergencyCareProgramme.tagline,
    description: fromPlainText(emergencyCareProgramme.overview),
    shortDescription:
      homelessWelfareProgram.focusAreas[0]?.description ||
      emergencyCareProgramme.tagline,
    benefits: fromPlainText(emergencyCareProgramme.concludingNote),
    beneficiaries: '265 Rescues · 145 Beds',
    image: emergencyCareProgramme.image,
    imageAlt: emergencyCareProgramme.imageAlt,
    helpline: { ...emergencyCareProgramme.helpline },
    services: emergencyCareProgramme.services.map((s) => ({ ...s })),
    facilities: emergencyCareProgramme.facilities.map((f) => ({ ...f })),
    objectives: emergencyCareProgramme.services.map((s) => `${s.title}: ${s.description}`),
    whoItSupports:
      'Homeless, destitute, injured, and mentally ill individuals found in distress on streets, railway stations, and public spaces.',
    reportingSummary:
      'Official figures documented in the Helping Hearts Programme Report across our street outreach and hospital intake.',
    impactMetrics: emergencyCareProgramme.impactMetrics.map((m) => ({ ...m })),
    demographicBreakdown: emergencyCareProgramme.demographicBreakdown,
    isBuiltInEmergency: true,
  },
  ...PROGRAMME_CATEGORIES.map((cat) => {
    const orderMap = { 'mid-term': 2, 'long-term': 3, livelihood: 4 };
    const stepMap = { 'mid-term': '02', 'long-term': '03', livelihood: '04' };
    const focusMap = {
      'mid-term': homelessWelfareProgram.focusAreas[1],
      'long-term': homelessWelfareProgram.focusAreas[2],
      livelihood: homelessWelfareProgram.focusAreas[3],
    };
    const focus = focusMap[cat.id];
    const firstMetric = cat.impactMetrics?.[0];
    return {
      id: cat.id,
      slug: cat.slug,
      category: 'welfare_of_homeless',
      order: orderMap[cat.id] || 5,
      step: stepMap[cat.id] || '05',
      title: cat.title,
      shortTitle: cat.shortTitle,
      badge: cat.badge,
      icon: cat.icon,
      tone: cat.tone,
      tagline: cat.tagline,
      description: fromPlainText(cat.overview),
      shortDescription: focus?.description || cat.tagline,
      benefits: null,
      beneficiaries: firstMetric
        ? `${firstMetric.value} ${firstMetric.label}`
        : '',
      image: cat.image,
      imageAlt: cat.imageAlt,
      objectives: [...cat.objectives],
      whoItSupports: cat.whoItSupports,
      reportingSummary: cat.reportingSummary,
      facilities: cat.facilities.map((f) => ({ ...f })),
      impactMetrics: cat.impactMetrics.map((m) => ({ ...m })),
    };
  }),
  ...needyWelfareProgram.initiatives.map((init, idx) => {
    const slug = init.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    return {
      id: `needy-${slug}`,
      slug: `needy-${slug}`,
      category: 'welfare_of_needy',
      order: idx + 1,
      step: String(idx + 1).padStart(2, '0'),
      title: init.title,
      shortTitle: init.title,
      badge: 'Public Healthcare Access',
      icon: 'fa-solid fa-briefcase-medical',
      tone: 'red',
      tagline: '',
      description: fromPlainText(init.description),
      shortDescription: init.description,
      benefits: init.stat ? fromPlainText(init.stat) : null,
      beneficiaries: init.stat || '',
      stat: init.stat || '',
      image: init.image || '',
      imageAlt: init.imageAlt || init.title,
      objectives: [],
      whoItSupports: '',
      reportingSummary: '',
      facilities: [],
      impactMetrics: init.stat
        ? [{ label: 'Key Impact', value: init.stat, subtext: '' }]
        : [],
    };
  }),
];

export const CMS_DEFAULTS = {
  global: DEFAULT_GLOBAL,
  home: DEFAULT_HOME,
  programs: DEFAULT_PROGRAMS_PAGE,
  impact: DEFAULT_IMPACT,
  story: DEFAULT_STORY,
  events: DEFAULT_EVENTS_PAGE,
  shelters: DEFAULT_SHELTERS_PAGE,
  donate: DEFAULT_DONATE_PAGE,
  join: DEFAULT_JOIN_PAGE,
  contact: DEFAULT_CONTACT,
  legal: DEFAULT_LEGAL,
};

function isPlainObject(val) {
  return Boolean(val && typeof val === 'object' && !Array.isArray(val));
}

/**
 * Deep-merges a Firestore CMS document onto its built-in default so missing
 * fields safely fall back, while arrays saved by the admin (even empty ones
 * when intentionally cleared) replace defaults cleanly.
 */
export function mergeCmsData(defaults, remote) {
  if (!isPlainObject(remote)) return defaults;

  const result = { ...defaults };
  for (const key of Object.keys(remote)) {
    const remoteVal = remote[key];
    if (remoteVal === undefined) continue;

    // Never deep-merge ProseMirror rich text docs — treat as atomic value
    if (
      isPlainObject(remoteVal) &&
      remoteVal.type === 'doc' &&
      Array.isArray(remoteVal.content)
    ) {
      result[key] = remoteVal;
      continue;
    }

    if (isPlainObject(defaults?.[key]) && isPlainObject(remoteVal)) {
      result[key] = mergeCmsData(defaults[key], remoteVal);
    } else {
      result[key] = remoteVal;
    }
  }
  return result;
}

/**
 * Accepts either a raw 11-character YouTube ID or a full YouTube URL
 * (youtube.com/watch?v=..., youtu.be/..., youtube.com/embed/...) and
 * returns the clean video ID.
 */
export function extractYoutubeId(input) {
  if (!input || typeof input !== 'string') return '';
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : trimmed;
}

export function slugifyProgram(title) {
  return String(title || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 64);
}
