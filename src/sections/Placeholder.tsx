import { isPlaceholder } from '../content/site'

/** Renders a value, or a clearly-marked "to be confirmed" placeholder. */
export function Value({ value, label }: { value?: string; label: string }) {
  if (isPlaceholder(value)) return <span className="placeholder">◌ {label} — to be confirmed</span>
  return <>{value}</>
}
