import brand from '../../../../packages/brand/identity.json'
export function BrandMark() {
  return (
    <svg viewBox="0 0 100 100" width="36" height="36" aria-hidden="true" className="text-gold shrink-0" fill="none" stroke="currentColor" strokeLinejoin="round">
      <path d={brand.mark.outline} strokeWidth="2.5" />
      <path d={brand.mark.facets} strokeWidth="1.3" />
      <path d={brand.mark.rune} strokeWidth="2.5" />
    </svg>
  )
}
