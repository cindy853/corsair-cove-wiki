import type { ArticleSummary } from '@/components/ui/article-card'

import { categories, isCategoryKey, type CategoryKey } from './categories'

export type HomeArticleSummary = ArticleSummary & Readonly<{ path: string }>

export type HomeMedia = Readonly<{
  alt: string
  src: string
}>

export type SizedHomeMedia = HomeMedia & Readonly<{
  height: number
  sizes: string
  width: number
}>

export type OfficialTrailerMedia = Readonly<{
  embedTitle: string
  embedUrl: string
  poster: SizedHomeMedia
  title: string
  videoId: string
  watchUrl: string
}>

export type JourneyStep = Readonly<{
  description: string
  title: string
}>

export type HeroReleaseReviewContext = Readonly<{
  checked: Readonly<{ date: string; displayDate: string }>
  release: Readonly<{ date: string; displayDate: string; label: string }>
  reviews: Readonly<{
    label: string
    positivePercent: number
    sentiment: string
    total: number
  }>
  source: Readonly<{ href: string; label: string }>
}>

export type CategoryOverview = Readonly<{
  category: (typeof categories)[number]
  description: string
  image?: HomeMedia
  note: string
}>

export type PreviewRow = Readonly<{
  detail: string
  name: string
}>

const categoryCopy: Record<CategoryKey, Omit<CategoryOverview, 'category'>> = {
  guides: {
    description: 'Start with the published beginner guide and build a dependable first settlement loop.',
    note: '1 published guide',
  },
  'golden-city': {
    description: 'Prepare for the later Seven Seas region without relying on an unverified fixed route.',
    note: 'Preparation overview',
  },
  population: {
    description: 'Separate housing capacity, total population, and the Drifters available for new work.',
    image: {
      alt: 'Broad Corsair Cove settlement beside waterfalls and an airship',
      src: '/images/screenshots/steam-screenshot-09.jpg',
    },
    note: '3 measures to track',
  },
  resources: {
    description: 'Follow construction, upkeep, and intermediate goods through visible production chains.',
    image: {
      alt: 'Dense coastal production network in Corsair Cove',
      src: '/images/screenshots/steam-screenshot-06.jpg',
    },
    note: '3 resource roles',
  },
  buildings: {
    description: 'Plan camp coverage, connections, staffing, routes, and storage before expanding.',
    image: {
      alt: 'Rocky vertical Corsair Cove settlement connected across several levels',
      src: '/images/screenshots/steam-screenshot-10.jpg',
    },
    note: '5 operating checks',
  },
  trading: {
    description: 'Keep the resource-selling Trading Post distinct from piers used by ships.',
    image: {
      alt: 'Ships and trade-pier interface in Corsair Cove',
      src: '/images/screenshots/steam-screenshot-02.jpg',
    },
    note: '2 systems compared',
  },
  exploration: {
    description: 'Supply a Captain and Crew, then use Discovery Points to enter the Seven Seas.',
    image: {
      alt: 'A Corsair Cove ship entering a tropical bay during exploration',
      src: '/images/screenshots/steam-screenshot-05.jpg',
    },
    note: 'Voyage preparation',
  },
  updates: {
    description: 'Published update articles will appear here when the editorial index contains them.',
    note: 'No published updates',
  },
}

export const heroActions = [
  { href: '/guides/how-to-play/', label: 'Start Beginner Guide' },
  { href: '/golden-city/', label: 'Explore Golden City' },
  { href: '/buildings/', label: 'Browse Buildings' },
] as const

export const heroFacts = [
  'Build a pirate haven across islands, slopes, and cliffs.',
  'Connect workers, transport routes, and production chains.',
  'Supply ships for quests and events across the Seven Seas.',
] as const

export const heroReleaseReview: HeroReleaseReviewContext = {
  checked: {
    date: '2026-08-24',
    displayDate: '24 Aug 2026',
  },
  release: {
    date: '2026-07-31',
    displayDate: '31 Jul 2026',
    label: 'Released',
  },
  reviews: {
    label: 'English Reviews',
    positivePercent: 87,
    sentiment: 'Very Positive',
    total: 1187,
  },
  source: {
    href: 'https://store.steampowered.com/app/1368140/Corsair_Cove/',
    label: 'Official Steam store',
  },
}

export const heroMedia: SizedHomeMedia = {
  alt: 'A pirate haven built across a tropical cove with cliffs and waterfalls',
  height: 810,
  sizes: '(min-width: 64rem) 42rem, 100vw',
  src: '/images/hero/steam-page-background.png',
  width: 1438,
}

const officialTrailerVideoId = 'GsKcFE9oMFA'

export const officialMedia: OfficialTrailerMedia = {
  embedTitle: 'Official Corsair Cove announcement trailer',
  embedUrl: `https://www.youtube-nocookie.com/embed/${officialTrailerVideoId}?autoplay=1&rel=0`,
  poster: {
    alt: 'Corsair Cove official announcement trailer showing a cliffside pirate settlement',
    height: 720,
    sizes: '(min-width: 64rem) 36rem, 100vw',
    src: '/images/hero/official-youtube-trailer.jpg',
    width: 1280,
  },
  title: 'Official announcement trailer',
  videoId: officialTrailerVideoId,
  watchUrl: `https://www.youtube.com/watch?v=${officialTrailerVideoId}`,
}


export const structuredPreviewMedia = {
  buildings: {
    alt: 'Military Fortress connected to a working Corsair Cove settlement network',
    height: 1080,
    sizes: '(min-width: 64rem) 28rem, 100vw',
    src: '/images/screenshots/steam-screenshot-03.jpg',
    width: 1920,
  },
  population: {
    alt: 'Corsair Cove pirates overlooking their tropical island settlement',
    height: 215,
    sizes: '(min-width: 64rem) 28rem, 100vw',
    src: '/images/hero/steam-header.jpg',
    width: 460,
  },
  trading: {
    alt: 'Corsair Cove captain and Trade Pier interface beside a docked ship',
    height: 1080,
    sizes: '(min-width: 64rem) 28rem, 100vw',
    src: '/images/screenshots/steam-screenshot-08.jpg',
    width: 1920,
  },
  resources: {
    alt: 'Livestock and connected settlement structures in Corsair Cove',
    height: 1080,
    sizes: '(min-width: 64rem) 28rem, 100vw',
    src: '/images/screenshots/steam-screenshot-04.jpg',
    width: 1920,
  },
  'golden-city': {
    alt: 'Gold-themed island event and reward choices in the Seven Seas',
    height: 1080,
    sizes: '(min-width: 64rem) 28rem, 100vw',
    src: '/images/screenshots/steam-screenshot-07.jpg',
    width: 1920,
  },
} as const satisfies Record<
  'buildings' | 'population' | 'trading' | 'resources' | 'golden-city',
  SizedHomeMedia
>
export const journeySteps: readonly JourneyStep[] = [
  {
    title: 'Beginner Guide',
    description: 'Learn the settlement, workforce, logistics, and voyage loop before expanding.',
  },
  {
    title: 'Grow Population',
    description: 'Track housing capacity separately from total population and available Drifters.',
  },
  {
    title: 'Build Production Chains',
    description: 'Connect inputs, complete staffing, Fetcher routes, and available output storage.',
  },
  {
    title: 'Unlock Trade and Resources',
    description: 'Stabilize essentials, keep genuine surpluses, and follow the Compass requirements.',
  },
  {
    title: 'Reach the Golden City',
    description: 'Prepare a supplied ship and a resilient home economy for later exploration.',
  },
]

export const categoryOverviews: readonly CategoryOverview[] = categories.map((category) => ({
  category,
  ...categoryCopy[category.key],
}))

export const gameFactRows: PreviewRow[] = [
  { name: 'Developer', detail: 'Limbic Entertainment' },
  { name: 'Publisher', detail: 'Hooded Horse' },
  { name: 'Core loop', detail: 'Vertical settlement building linked to seafaring exploration' },
]

export const buildingRows: PreviewRow[] = [
  { name: 'Camp area', detail: 'Place the building within a Pirate Camp\'s supported area.' },
  { name: 'Connection', detail: 'Keep the building linked to the haven for construction and operation.' },
  { name: 'Workforce', detail: 'Fill every required job before expecting production.' },
  { name: 'Input route', detail: 'Connect the building to a source that has output available.' },
  { name: 'Output space', detail: 'Clear or route stored output so the chain can continue.' },
]

export const populationRows: PreviewRow[] = [
  { name: 'Housing capacity', detail: 'The room available to house people.' },
  { name: 'Total population', detail: 'The people attached to the settlement across current roles.' },
  { name: 'Available Drifters', detail: 'Unassigned Hands available for construction, routes, jobs, or Crew.' },
]

export const tradingRows: PreviewRow[] = [
  { name: 'Trading Post', detail: 'Stores and sells resources for Coins.' },
  { name: 'Trade Pier', detail: 'Supports ships; it is not a resource shop.' },
]

export const resourceRows: PreviewRow[] = [
  { name: 'Construction', detail: 'Materials used to build settlement structures and ships.' },
  { name: 'Upkeep', detail: 'Goods consumed by Hands or Crew while they work.' },
  { name: 'Intermediate', detail: 'Inputs transformed by later stages of a production chain.' },
]

export const goldenCityChecklist = [
  'Keep essential settlement jobs staffed while Crew is away.',
  'Supply the ship and its Crew through the Pier\'s Pirate Camp.',
  'Reveal regions through Discovery Points and follow visible objectives.',
] as const

export const frequentlyAskedQuestions = [
  {
    question: 'Does extra Housing create Drifters?',
    answer: 'Official material confirms that Housing provides capacity, but it does not confirm that empty capacity automatically creates or attracts Drifters.',
  },
  {
    question: 'Why is a connected building still idle?',
    answer: 'Connection is only one requirement. Check complete staffing, upkeep, an input route with available output, and space for the building\'s output.',
  },
  {
    question: 'Should I rush the Golden City?',
    answer: 'No fixed beginner timetable is verified. Prepare an economy that can support a ship and Crew without emptying critical settlement jobs.',
  },
]

function isNonemptyString(value: unknown): value is string {
  return typeof value === 'string' && Boolean(value.trim())
}

function readHomeArticle(value: unknown): HomeArticleSummary {
  if (!value || typeof value !== 'object') {
    throw new Error('Each homepage article summary must be an object.')
  }

  const article = value as Record<string, unknown>
  if (!isCategoryKey(article.category)) throw new Error('Homepage article category is invalid.')
  if (article.draft !== false) throw new Error('Homepage article summaries must be published.')
  if (!isNonemptyString(article.title) || !isNonemptyString(article.description)) {
    throw new Error('Homepage article title and description are required.')
  }
  if (!isNonemptyString(article.path) || !/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)+$/.test(article.path)) {
    throw new Error('Homepage article path must be canonical.')
  }
  if (!isNonemptyString(article.image) || !article.image.startsWith('/images/')) {
    throw new Error('Homepage article image must be local official media.')
  }
  if (!isNonemptyString(article.imageAlt)) throw new Error('Homepage article image alt is required.')
  if (!isNonemptyString(article.publishedAt) || !isNonemptyString(article.updatedAt)) {
    throw new Error('Homepage article dates are required.')
  }
  if (article.featured !== undefined && typeof article.featured !== 'boolean') {
    throw new Error('Homepage article featured state is invalid.')
  }

  return {
    category: article.category,
    description: article.description,
    draft: false,
    featured: article.featured as boolean | undefined,
    image: article.image,
    imageAlt: article.imageAlt,
    path: article.path,
    publishedAt: article.publishedAt,
    title: article.title,
    updatedAt: article.updatedAt,
  }
}

export function readHomeArticleSummaries(
  serialized = process.env.CORSAIR_COVE_SHELL_ARTICLES,
): HomeArticleSummary[] {
  if (!serialized) throw new Error('Homepage article summaries are missing.')

  let parsed: unknown
  try {
    parsed = JSON.parse(serialized)
  } catch (error) {
    throw new Error('Homepage article summaries must be valid JSON.', { cause: error })
  }

  if (!Array.isArray(parsed)) throw new Error('Homepage article summaries must be an array.')
  return parsed.map(readHomeArticle)
}
