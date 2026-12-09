export function Ico({ id, size = 22 }: { id: string; size?: number }) {
  return (
    <svg width={size} height={size} aria-hidden="true">
      <use href={`#${id}`} />
    </svg>
  );
}

export function Arrow({ size = 16 }: { size?: number }) {
  return (
    <svg className="arr" width={size} height={size} aria-hidden="true">
      <use href="#i-arrow" />
    </svg>
  );
}
