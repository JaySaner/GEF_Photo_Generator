export const GEF_EVENT = {
  brandName: 'Global Entrepreneurs Forum',
  shortName: 'GEF PUNE 2027',
  theme: 'Connecting Entrepreneurs to the World of Possibilities',
  supportingMessage: 'Powering Viksit Bharat 2047 through Connect, Capital, and Market Access.',
  pillarsLine: 'Connect. Capital. Market.',
  dates: '15, 16 & 17 January 2027',
  datesShort: '15–17 January 2027',
  venue: 'The Orchid Hotel, Balewadi, Pune, India',
  venueShort: 'The Orchid Hotel, Balewadi, Pune',
  officialUrl: 'https://gefofficial.com/',
  eventUrl: 'https://gefofficial.com/GEFPune2027',
};

export const OFFICIAL_STATS = [
  { target: 3000, suffix: '+', label: 'Entrepreneurs' },
  { target: 120, suffix: '+', label: 'Speakers' },
  { target: 100, suffix: '+', label: 'Investors & VCs' },
  { target: 50, suffix: '+', label: 'Partners' },
  { target: 30, suffix: '+', label: 'Diplomats & Global Thought Leaders' },
  { target: 25, suffix: '+', label: 'Countries Represented by Delegates' },
];

export const CORE_PILLARS = [
  {
    key: 'connect',
    title: 'Connect',
    description:
      'Forge high-trust relationships across founders, diplomats, industry leaders, institutions, and global trade delegations.',
  },
  {
    key: 'capital',
    title: 'Capital',
    description:
      'Bridge visionary enterprises and high-growth startups with venture capital, institutional funds, and strategic investors.',
  },
  {
    key: 'market',
    title: 'Market',
    description:
      'Unlock cross-border expansion pathways taking resilient innovation from Rural Bharat directly to global markets.',
  },
];

export const CONFERENCE_TRACKS = [
  {
    num: '01',
    key: 'ai',
    title: 'AI – Artificial Intelligence',
    description: 'Practical AI adoption, enterprise transformation, and global AI perspectives.',
  },
  {
    num: '02',
    key: 'defence',
    title: 'Defence – Technology and Innovation',
    description: 'Indigenous defence capabilities, deep-tech R&D, and strategic partnerships.',
  },
  {
    num: '03',
    key: 'agri',
    title: 'Agri Entrepreneurship',
    description: 'Rural enterprise, value-added agriculture, and agri-tech global market access.',
  },
  {
    num: '04',
    key: 'education',
    title: 'Education',
    description: 'Future-ready talent, institutional leadership, and global academic collaboration.',
  },
  {
    num: '05',
    key: 'startup',
    title: 'Startup Ecosystem',
    description: 'Venture scale-up, capital readiness, mentorship, and cross-border expansion.',
  },
];

export const PARTICIPANT_CATEGORIES = ['Delegate'];

export const OUTPUT_FORMATS = [
  {
    key: 'profile',
    label: 'Profile DP',
    dimensionsLabel: '1080 × 1080 px',
    ratioLabel: '1:1 Square',
    width: 1080,
    height: 1080,
    layout: 'square_profile',
  },
  {
    key: 'instagram_post',
    label: 'Instagram Post',
    dimensionsLabel: '1080 × 1080 px',
    ratioLabel: '1:1 Square',
    width: 1080,
    height: 1080,
    layout: 'square_post',
  },
  {
    key: 'instagram_story',
    label: 'Instagram Story',
    dimensionsLabel: '1080 × 1920 px',
    ratioLabel: '9:16 Vertical',
    width: 1080,
    height: 1920,
    layout: 'vertical_story',
  },
  {
    key: 'whatsapp_status',
    label: 'WhatsApp Status',
    dimensionsLabel: '1080 × 1920 px',
    ratioLabel: '9:16 Vertical',
    width: 1080,
    height: 1920,
    layout: 'vertical_status',
  },
  {
    key: 'linkedin_square',
    label: 'LinkedIn Post (1:1)',
    dimensionsLabel: '1200 × 1200 px',
    ratioLabel: '1:1 Corporate',
    width: 1200,
    height: 1200,
    layout: 'linkedin_square',
  },
  {
    key: 'linkedin_landscape',
    label: 'LinkedIn Post (Wide)',
    dimensionsLabel: '1200 × 627 px',
    ratioLabel: '1.91:1 Banner',
    width: 1200,
    height: 627,
    layout: 'linkedin_landscape',
  },
];

export const WHATSAPP_PREFILLED_MESSAGE = `I'm excited to be part of GEF Pune 2027 – Global Entrepreneurs Forum!

Join us on 15, 16 & 17 January 2027 at The Orchid Hotel, Balewadi, Pune.

Connecting Entrepreneurs to the World of Possibilities.

Connect. Capital. Market.

Know more: https://gefofficial.com/GEFPune2027

#GEFPune2027 #GlobalEntrepreneursForum`;

export const buildCaptions = ({ name, categoryLabel, designation, organisation }) => {
  const cleanName = (name || '').trim();
  const isSpeaker = (categoryLabel || '').toLowerCase() === 'speaker';
  const rolePhrase = isSpeaker ? ' as a Speaker' : '';
  const orgPhrase = organisation ? ` (${organisation.trim()})` : '';
  const identityLine = cleanName
    ? isSpeaker
      ? `Honoured to join Global Entrepreneurs Forum – GEF Pune 2027 as a Speaker${orgPhrase}!`
      : `Delighted to share that I am joining Global Entrepreneurs Forum – GEF Pune 2027${orgPhrase}!`
    : isSpeaker
      ? `Honoured to be a Speaker at Global Entrepreneurs Forum – GEF Pune 2027!`
      : `Delighted to be part of Global Entrepreneurs Forum – GEF Pune 2027!`;

  const linkedin = `${identityLine}

Looking forward to connecting with entrepreneurs, investors, global business leaders and innovators.

15–17 January 2027
The Orchid Hotel, Balewadi, Pune.

Connecting Entrepreneurs to the World of Possibilities.

Connect. Capital. Market.

Know more: https://gefofficial.com/GEFPune2027

#GEFPune2027 #GlobalEntrepreneursForum #Entrepreneurship #Networking #ViksitBharat2047`;

  const instagram = `${isSpeaker ? 'Honoured to speak at' : 'Excited to join'} Global Entrepreneurs Forum – GEF Pune 2027${rolePhrase}!${designation ? `\n${designation.trim()}${organisation ? ` · ${organisation.trim()}` : ''}` : ''}

15, 16 & 17 January 2027
The Orchid Hotel, Balewadi, Pune

Connecting Entrepreneurs to the World of Possibilities.
Connect. Capital. Market.

Details: gefofficial.com/GEFPune2027

#GEFPune2027 #GlobalEntrepreneursForum #ViksitBharat2047 #PuneEvents #GlobalEntrepreneurs`;

  const general = `Proud to be part of Global Entrepreneurs Forum – GEF Pune 2027${rolePhrase}.

Dates: 15, 16 & 17 January 2027
Venue: The Orchid Hotel, Balewadi, Pune, India
Theme: Connecting Entrepreneurs to the World of Possibilities

Powering Viksit Bharat 2047 through Connect, Capital, and Market Access.

Official Event Page: https://gefofficial.com/GEFPune2027

#GEFPune2027 #GlobalEntrepreneursForum`;

  return {
    linkedin,
    instagram,
    whatsapp: WHATSAPP_PREFILLED_MESSAGE,
    general,
  };
};
