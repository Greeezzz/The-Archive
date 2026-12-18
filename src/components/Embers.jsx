import { useTheme } from '../lib/theme';

/**
 * Palace-only atmosphere: a few embers drifting up from the bottom of the
 * screen, the way ash rises off a fire in a dark fable.
 *
 * The layout is generated from a fixed hash instead of Math.random(), so
 * renders stay pure and the same embers appear on every visit. Transform and
 * opacity only; hidden under prefers-reduced-motion (palace.css).
 */
const COUNT = 18;

const rand = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const EMBERS = Array.from({ length: COUNT }, (_, i) => ({
  left: rand(i, 1) * 100,
  size: 2 + rand(i, 2) * 3.2,
  duration: 16 + rand(i, 3) * 18,
  delay: -rand(i, 4) * 34,
  sway: (rand(i, 5) - 0.5) * 140,
  tone: rand(i, 6) > 0.55 ? 'ember' : 'gold',
}));

export default function Embers() {
  const theme = useTheme();
  if (theme !== 'palace') return null;

  return (
    <div className="embers" aria-hidden="true">
      {EMBERS.map((e, i) => (
        <i
          key={i}
          className={`embers__p embers__p--${e.tone}`}
          style={{
            left: `${e.left}%`,
            width: `${e.size}px`,
            height: `${e.size}px`,
            animationDuration: `${e.duration}s`,
            animationDelay: `${e.delay}s`,
            '--sway': `${e.sway}px`,
          }}
        />
      ))}
    </div>
  );
}
