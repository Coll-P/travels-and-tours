import type { PackageItem } from '@/types/content'

export interface PackageCategory {
  key: string
  /** package_type values that belong to this category (lowercased) */
  match: string[]
  image: string
}

/** The four marketing categories shown on the packages landing page. */
export const PACKAGE_CATEGORIES: PackageCategory[] = [
  {
    key: 'honeymoon',
    match: ['honeymoon'],
    image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=900&q=80',
  },
  {
    key: 'family',
    match: ['family'],
    image: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=900&q=80',
  },
  {
    key: 'office',
    match: ['office', 'corporate'],
    image: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=900&q=80',
  },
  {
    key: 'individual',
    match: ['individual', 'solo'],
    image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900&q=80',
  },
]

export function getCategory(key: string): PackageCategory | undefined {
  return PACKAGE_CATEGORIES.find((c) => c.key === key)
}

export function packageMatchesCategory(pkg: PackageItem, categoryKey: string): boolean {
  const category = getCategory(categoryKey)
  if (!category) return false
  const type = (pkg.package_type ?? '').toLowerCase()
  return category.match.some((m) => type.includes(m))
}

export function filterPackagesByCategory(
  list: PackageItem[],
  categoryKey: string,
): PackageItem[] {
  return list.filter((pkg) => packageMatchesCategory(pkg, categoryKey))
}
