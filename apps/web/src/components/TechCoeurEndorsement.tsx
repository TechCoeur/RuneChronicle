import artwork from '../../../../packages/brand/techcoeur.json'

export function TechCoeurEndorsement() {
  return (
    <span role="img" aria-label="by TechCoeur" className="inline-flex items-center gap-1 text-muted">
      <span aria-hidden="true" className="text-xs">by</span>
      <svg aria-hidden="true" width="96" height="36" viewBox={artwork.horizontal.viewBox} fill="currentColor">
        {artwork.horizontal.paths.map((path, index) => <path key={index} d={path.d} />)}
      </svg>
    </span>
  )
}
