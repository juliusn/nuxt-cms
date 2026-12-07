export type Image = {
  src: string
  alt: string
}

export type GalleryImage = Image & {
  id: string
}

export type SectionImage = Image & {
  expandable?: boolean
}

type Feature = {
  title?: string
  description?: string
  icon?: string
  to?: string
}

export type Header = {
  headline?: string
  title?: string
  description?: string
}

export type Section = {
  title?: string
  description?: string
  icon?: string
  image?: SectionImage
  features: Feature[]
}

export type CardWithFeatures = Feature & {
  features: Feature[]
}

export type SiteSettings = {
  name: string
  logo?: Image
  favicon?: Image
  seo?: PageContent['seo']
}

type SectionBlock = {
  id: string
  type: 'section'
  content: Section
}

type FeatureCardBlock = {
  id: string
  type: 'featureCardBlock'
  cards: CardWithFeatures[]
}

export type ContentBlock = SectionBlock | FeatureCardBlock

export type PageContent = {
  seo?: {
    title: string
    description?: string
    image?: Image
  }
  header?: Header
  blocks: ContentBlock[]
}

export type Page = PageContent & {
  slug: string
  navigationLabel: string
}

export type PageSummary = Pick<Page, 'slug' | 'navigationLabel'> & {
  id: number
  published: boolean
}
