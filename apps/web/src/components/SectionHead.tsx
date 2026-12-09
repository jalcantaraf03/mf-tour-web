import type { ReactNode } from 'react';

export function SectionHead({
  idx,
  label,
  id,
  title,
  children,
}: {
  idx: string;
  label: string;
  id: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="sec-head">
      <div className="sec-idx">
        <b>{idx}</b>
        <span>{label}</span>
      </div>
      <h2 id={id}>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}
