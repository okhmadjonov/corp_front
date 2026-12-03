export type Sort = 'new' | 'popular'

export interface NamedItem {
  id: number
  name: string
}

export interface Tag extends NamedItem {
  slug: string
}

export interface Page<T> {
  items: T[]
  total: number
  limit: number
  offset: number
}

export interface ClothesCard {
  id: number
  name: string
  slug: string
  brand: string | null
  views_count: number
  gender: NamedItem
  season: NamedItem
  main_image: string | null
  main_thumb: string | null
  min_price: string | null
}

export interface PatternCard {
  id: number
  name: string
  slug: string
  brand: string | null
  views_count: number
  price: string
  gender: NamedItem
  season: NamedItem
  preview_image: string | null
  preview_thumb: string | null
}


export interface VariantItem {
  id: number
  size: string
  color: string
  price: string
  stock_quantity: number
  sku: string
}

export interface GalleryImage {
  id: number
  url: string
  thumb_url?: string | null
  sort_order: number
  is_main: boolean
}

export interface LinkItem {
  id: number
  name: string
  slug: string
}

/** Kiyim sahifasida yonida chiqadigan pattern */
export interface ClothesPatternItem {
  id: number
  name: string
  slug: string
  price: string
  preview_image: string | null
  preview_thumb: string | null
  /** yuklab olinadigan fayli bormi (fayl o'zi faqat admin ruxsatidan keyin) */
  has_download: boolean
}

export interface ClothesDetail {
  id: number
  name: string
  slug: string
  description: string | null
  brand: string | null
  material: string | null
  views_count: number
  gender: NamedItem
  season: NamedItem
  tags: Tag[]
  variants: VariantItem[]
  images: GalleryImage[]
  patterns: ClothesPatternItem[]
}

export interface PatternFileItem {
  id: number
  url: string
  thumb_url: string | null
  kind: 'preview' | 'download'
  file_type: 'image' | 'pdf'
  sort_order: number
  is_main: boolean
}

export interface PatternDetail {
  id: number
  name: string
  slug: string
  description: string | null
  brand: string | null
  material: string | null
  price: string
  views_count: number
  gender: NamedItem
  season: NamedItem
  tags: Tag[]
  files: PatternFileItem[]
  clothes: LinkItem[]
  has_download: boolean
}