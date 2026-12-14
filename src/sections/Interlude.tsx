/**
 * A breath between chapters: the copy steps aside and the camera travels
 * through the world on its own. Purely decorative.
 */
export function Interlude({ index, label }: { index: string; label: string }) {
  return (
    <div className="interlude" aria-hidden="true">
      <span className="interlude__line" />
      <span className="interlude__index">{index}</span>
      <span className="interlude__label">{label}</span>
    </div>
  )
}
