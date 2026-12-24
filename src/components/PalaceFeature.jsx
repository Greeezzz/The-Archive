import { useState } from 'react';
import { Link } from 'react-router-dom';
import characters from '../data/characters.json';
import { Frame } from './lines';
import Reveal from './motion/Reveal';

// Standard portrait entries only: wide designs would crop badly in a 4:5 frame.
const POOL = characters.filter((c) => !c.isWiderDesign);

// A toothed wheel, drawn once: the clockwork behind the portrait (trams, lifts
// and mechanical carriages are all part of the gaslit city).
const pt = (r, a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
const COG = (() => {
  const teeth = 28;
  const step = (Math.PI * 2) / teeth;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    d += `${i === 0 ? 'M' : 'L'}${pt(92, a)} L${pt(100, a + step * 0.16)} L${pt(100, a + step * 0.42)} L${pt(92, a + step * 0.58)} `;
  }
  return `${d}Z`;
})();
const TICKS = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  return `M${pt(60, a)} L${pt(i % 3 === 0 ? 72 : 67, a)}`;
}).join(' ');

/**
 * Palace-theme hero companion: one dossier, picked at random per visit, shown
 * in a gilded frame the way a salon would hang a single portrait. Rendered by
 * Home only while the Palace theme is active.
 */
export default function PalaceFeature() {
  const [c] = useState(() => POOL[Math.floor(Math.random() * POOL.length)]);
  const small = c.image.replace('/characters/', '/characters/480/');

  return (
    <Reveal delay={0.25} className="palace-feature">
      <svg className="palace-feature__cog" viewBox="-110 -110 220 220" aria-hidden="true" focusable="false">
        <path d={COG} />
        <circle r="84" />
        <circle r="56" />
        <circle r="30" />
        <path d={TICKS} />
      </svg>
      <Frame className="palace-feature__frame" hoverable={false}>
        <img
          src={c.image}
          srcSet={`${small} 480w, ${c.image} 900w`}
          sizes="(max-width: 1000px) 80vw, 30vw"
          alt={`${c.name}, character design`}
          width="900"
          height="1126"
          decoding="async"
        />
      </Frame>

      <p className="palace-feature__no">Case File {c.number}</p>
      <p className="palace-feature__name">{c.name}</p>
      <p className="palace-feature__quote">&ldquo;{c.quote}&rdquo;</p>
      <Link className="palace-feature__link" to={`/archive?entry=${c.number}`}>
        Open the file <span aria-hidden="true">&rarr;</span>
      </Link>
    </Reveal>
  );
}
