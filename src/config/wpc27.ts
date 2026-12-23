import type {
  CampGalleryItem,
  CampLifecycleState,
  CampMediaItem,
  CampMinister,
  CampPillar,
  CampScheduleDay,
  CampTrack,
  CampZoneId,
} from '@/types/wpc27';

export const WPC27_CONFIG = {
  churchName: 'THE WISDOM CHURCH',
  eventName: "WISDOM POWER CONFERENCE '27",
  shortName: "WPC '27",
  theme: 'THE ALMIGHTY GOD',
  tagline: 'Four days of raw power, prophetic clarity, and supernatural encounter.',
  dateRangeLabel: '25–28 March 2027',
  startDateIso: '2027-03-25T17:00:00+01:00',
  endDateIso: '2027-03-28T13:00:00+01:00',
  lifecycle: 'upcoming' as CampLifecycleState,
  logoUrl: '/brand/logo.avif',
  mainFlyerUrl: '/brand/wpc27-flyer-main.jpg',
  scheduleFlyerUrl: '/brand/wpc27-flyer-schedule.jpg',
  venue: {
    name: 'The Wisdom Church — Honour Garden',
    address: 'Honour Garden, Alasia, Lekki–Epe Expressway, Lagos, Nigeria',
    shortLocation: 'Honour Garden, Alasia, Lekki–Epe Expressway',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Honour+Garden+Alasia+Lekki+Epe+Expressway+Lagos+Nigeria',
    mapEmbedUrl:
      'https://www.google.com/maps?q=Alasia,Lekki-Epe+Expressway,Lagos,Nigeria&output=embed',
    accessRoutes: [
      'Via Lekki–Epe Expressway (heading toward Ajah / Sangotedo — exit at Alasia Bus Stop).',
      'Dedicated Wisdom Church directional marshals and shuttle drop-offs from Lekki Phase 1, Ajah, and Sangotedo.',
      'Ample on-site parking and accessible drop-off lanes at Honour Garden Gate.',
    ],
  },
  giving: {
    onlineGivingUrl: process.env.NEXT_PUBLIC_WPC_GIVING_URL || '',
    sponsorshipUrl: process.env.NEXT_PUBLIC_WPC_SPONSORSHIP_URL || '',
    suggestedAmountsNgn: [10000, 25000, 50000, 100000, 250000],
  },
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.wisdomchurchhq.org/api/v1',
    formSlug: process.env.NEXT_PUBLIC_WPC_FORM_SLUG || 'wpc-2027',
    livestreamUrl: process.env.NEXT_PUBLIC_WPC_LIVESTREAM_URL || '',
  },
  stats: [
    { value: '10,000+', label: 'Expected Attendees', detail: 'In-person at Honour Garden & streaming globally' },
    { value: '4 DAYS', label: 'Power-Packed Sessions', detail: 'Pre-conference prayers through Grand Finale' },
    { value: '6', label: 'Dedicated Sessions', detail: 'Morning & evening encounters in the Word & Spirit' },
    { value: 'FREE', label: 'Registration & Entry', detail: 'Open admission with instant QR pass & DP' },
  ],
  zones: [
    { id: 'overview' as CampZoneId, label: 'Experience', shortLabel: 'Arena' },
    { id: 'stage' as CampZoneId, label: 'Ministers', shortLabel: 'Stage' },
    { id: 'board' as CampZoneId, label: 'Programme', shortLabel: 'Schedule' },
    { id: 'gate' as CampZoneId, label: 'Registration', shortLabel: 'Register' },
    { id: 'stands' as CampZoneId, label: 'Moments', shortLabel: 'Moments' },
    { id: 'market' as CampZoneId, label: 'Vendors', shortLabel: 'Vendors' },
    { id: 'roads' as CampZoneId, label: 'Directions', shortLabel: 'Venue' },
  ],
  pillars: [
    {
      letter: 'P',
      title: 'Presence & Prayer',
      subtitle: 'Pre-Conference Altar',
      description:
        'We open the conference week on Thursday 25 March with fervent physical prayers—aligning our hearts and the atmosphere at Honour Garden for an unmistakable move of The Almighty God.',
      scripture: 'Psalm 63:2',
    },
    {
      letter: 'O',
      title: 'Outpouring of Power',
      subtitle: 'Signs, Wonders & Impartation',
      description:
        'Experience the tangible demonstration of the Spirit—healing, deliverance, prophetic direction, and fresh fire for every believer, family, and leader.',
      scripture: '1 Corinthians 2:4',
    },
    {
      letter: 'W',
      title: 'Word of Wisdom',
      subtitle: 'Sound Doctrine & Illumination',
      description:
        'Deep, scripture-rooted teaching sessions designed to equip you with kingdom wisdom, spiritual maturity, and practical dominion for 2027 and beyond.',
      scripture: 'Ephesians 1:17–18',
    },
    {
      letter: 'E',
      title: 'Exaltation & Harvest',
      subtitle: 'Worship & Souls',
      description:
        'Unrestrained corporate worship lifting up The Almighty God alongside a mighty harvest of souls, transformed lives, and lasting testimonies.',
      scripture: 'Revelation 4:11',
    },
  ] as CampPillar[],
  schedule: [
    {
      id: 'thu-25',
      shortDay: 'Thur',
      dateNumber: '25',
      fullDateLabel: 'Thursday, 25 March 2027',
      headline: 'Pre-Conference Physical Prayers',
      summary: 'Setting the spiritual altar at Honour Garden before the main conference sessions begin.',
      sessions: [
        {
          id: 'thu-prayer',
          title: 'Pre-Conference Physical Prayers',
          timeLabel: '5:00 PM WAT',
          startIso: '2027-03-25T17:00:00+01:00',
          endIso: '2027-03-25T20:00:00+01:00',
          description:
            'Corporate intercession, prophetic declarations, and consecration at The Wisdom Church, Honour Garden, Alasia.',
          tag: 'Prayer',
        },
      ],
    },
    {
      id: 'fri-26',
      shortDay: 'Fri',
      dateNumber: '26',
      fullDateLabel: 'Friday, 26 March 2027',
      headline: 'Conference Day 1',
      summary: 'Morning & Evening Sessions — Unveiling The Almighty God in Word, Worship, and Power.',
      sessions: [
        {
          id: 'fri-morning',
          title: 'Day 1 — Morning Session',
          timeLabel: '9:00 AM WAT',
          startIso: '2027-03-26T09:00:00+01:00',
          endIso: '2027-03-26T13:00:00+01:00',
          description:
            'Deep teaching, leadership & ministry impartation, and intense morning worship.',
          tag: 'Morning',
        },
        {
          id: 'fri-evening',
          title: 'Day 1 — Evening Power Session',
          timeLabel: '5:00 PM WAT',
          startIso: '2027-03-26T17:00:00+01:00',
          endIso: '2027-03-26T21:00:00+01:00',
          description:
            'High-praise worship, prophetic ministration, and the opening night demonstration of power.',
          tag: 'Evening',
        },
      ],
    },
    {
      id: 'sat-27',
      shortDay: 'Sat',
      dateNumber: '27',
      fullDateLabel: 'Saturday, 27 March 2027',
      headline: 'Conference Day 2',
      summary: 'Morning & Evening Sessions — Supernatural activation, healing, and overflow.',
      sessions: [
        {
          id: 'sat-morning',
          title: 'Day 2 — Morning Session',
          timeLabel: '9:00 AM WAT',
          startIso: '2027-03-27T09:00:00+01:00',
          endIso: '2027-03-27T13:00:00+01:00',
          description:
            'Equipping the saints in wisdom, faith, and purpose with dynamic Word sessions.',
          tag: 'Morning',
        },
        {
          id: 'sat-evening',
          title: 'Day 2 — Evening Impartation Night',
          timeLabel: '5:00 PM WAT',
          startIso: '2027-03-27T17:00:00+01:00',
          endIso: '2027-03-27T21:30:00+01:00',
          description:
            'An unforgettable night of miracles, worship, and fresh fire at Honour Garden.',
          tag: 'Evening',
        },
      ],
    },
    {
      id: 'sun-28',
      shortDay: 'Sun',
      dateNumber: '28',
      fullDateLabel: 'Sunday, 28 March 2027',
      headline: 'Conference Day 3 — Grand Finale',
      summary: 'Morning Session — Celebration, thanksgiving, and commissioning into a new season.',
      sessions: [
        {
          id: 'sun-morning',
          title: 'Day 3 — Grand Finale Morning Session',
          timeLabel: '8:30 AM WAT',
          startIso: '2027-03-28T08:30:00+01:00',
          endIso: '2027-03-28T13:00:00+01:00',
          description:
            'Prophetic blessing, thanksgiving celebration, and glorious climax of Wisdom Power Conference 2027.',
          tag: 'Grand Finale',
        },
      ],
    },
  ] as CampScheduleDay[],
  ministers: [
    {
      id: 'host',
      name: 'Host Minister — The Wisdom Church',
      role: 'Senior Pastor & Convener',
      bio: 'Visionary leader of The Wisdom Church, dedicated to raising a generation grounded in the Word, burning with the Spirit, and walking in kingdom dominion.',
      isHost: true,
      initials: 'WC',
      accent: 'from-blue-600 to-cyan-400',
    },
    {
      id: 'guest-1',
      name: 'Guest Minister Lineup',
      role: 'Anointed Speakers & Worship Leaders',
      bio: 'Our full lineup of guest ministers, prophetic voices, and worship leaders for WPC ’27 is being unveiled progressively. Register now to receive first-access announcements.',
      initials: '01',
      accent: 'from-red-600 to-amber-500',
    },
    {
      id: 'guest-2',
      name: 'Wisdom Worship Collective',
      role: 'Host Worship Ministry',
      bio: 'Leading thousands in prophetic, heaven-touching worship across all 4 days at Honour Garden, Alasia.',
      initials: 'WW',
      accent: 'from-indigo-600 to-blue-400',
    },
    {
      id: 'guest-3',
      name: 'Special Guest Psalmist',
      role: 'Unveiling Soon',
      bio: 'Stay tuned to @thewisdomchurch and your registered email for the official guest psalmist reveal.',
      initials: '27',
      accent: 'from-amber-500 to-red-600',
    },
  ] as CampMinister[],
  media: [
    {
      id: 'trailer-27',
      title: "WPC '27 Official Theme Reveal: The Almighty God",
      subtitle: 'Honour Garden, Alasia · 25–28 March 2027',
      duration: '1:45',
      thumbnailUrl: '/brand/wpc27-flyer-main.jpg',
    },
    {
      id: 'schedule-overview',
      title: 'Conference Week at a Glance',
      subtitle: 'Thursday Prayers through Sunday Grand Finale',
      duration: '2:10',
      thumbnailUrl: '/brand/wpc27-flyer-schedule.jpg',
    },
  ] as CampMediaItem[],
  gallery: [
    {
      id: 'g1',
      label: 'The Theme',
      caption: 'Wisdom Power Conference 27 — The Almighty God (25–28 March 2027)',
      imageUrl: '/brand/wpc27-flyer-main.jpg',
    },
    {
      id: 'g2',
      label: 'Conference Week',
      caption: 'Four days of Pre-Conference Prayers, Morning & Evening Sessions, and Grand Finale.',
      imageUrl: '/brand/wpc27-flyer-schedule.jpg',
    },
  ] as CampGalleryItem[],
  tracks: [
    {
      id: 'yahweh-sabaoth',
      title: 'Yahweh Sabaoth',
      artist: 'Nathaniel Bassey',
      audioUrl: '/audio/yahweh-sabaoth.mp3',
      externalUrl: 'https://music.youtube.com/search?q=Yahweh+Sabaoth+Nathaniel+Bassey',
      moodFreqs: [130.81, 196.0, 261.63, 329.63], // C major lush worship pad fallback
    },
    {
      id: 'olorun-agbaye',
      title: 'Olorun Agbaye (You Are Mighty)',
      artist: 'Nathaniel Bassey ft. Chandler Moore',
      audioUrl: '/audio/olorun-agbaye.mp3',
      externalUrl: 'https://music.youtube.com/search?q=Olorun+Agbaye+Nathaniel+Bassey',
      moodFreqs: [146.83, 220.0, 293.66, 369.99], // D major warm pad fallback
    },
  ] as CampTrack[],
  social: {
    instagram: 'https://instagram.com',
    youtube: 'https://youtube.com',
    x: 'https://x.com',
    website: 'https://wisdomchurchhq.org',
  },
};
