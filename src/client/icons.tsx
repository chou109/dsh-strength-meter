/**
 * DshStrengthMeter inline icons (no icon-library dependency).
 */
export function BoltGlyph({ size = 14, className = 'sm-bolt' }: { size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M9.3 1.2a.55.55 0 0 1 .5.8L7.9 6.2h4.1a.55.55 0 0 1 .45.85l-6 8.6a.55.55 0 0 1-.98-.42l1.3-4.08H3a.55.55 0 0 1-.49-.73l3.1-8.4a.55.55 0 0 1 .5-.36h2.9a.55.55 0 0 1 .28.08Z" />
    </svg>
  )
}
