import Link from 'next/link';
import type { ExperienceDto } from '@mftour/shared';
import { Scene } from './Scene';

export function XpCard({ x, n, price }: { x: ExperienceDto; n: number; price: string }) {
  return (
    <Link className="xp" href={`/experiencias/${x.slug}`} data-track="click_experiencia" data-xp={x.slug}>
      <figure className="postal" style={{ margin: 0 }}>
        <Scene name={x.slug}>
          <span className="xp-more">Ver recorrido →</span>
        </Scene>
        <figcaption>
          <span>N.º 0{n}</span>
          <span>{x.sub}</span>
        </figcaption>
      </figure>
      <div className="xp-body">
        <h3>{x.title}</h3>
        <p>{x.who}</p>
        <div className="xp-line">
          <span>
            {x.dur} · {x.durShort}
          </span>
          <b>Desde ${price}</b>
        </div>
      </div>
    </Link>
  );
}
