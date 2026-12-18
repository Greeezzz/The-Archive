import { useState, useEffect } from 'react';
import characters from '../data/characters.json';
import Button from '../components/ui/Button';
import DecodeText from '../components/motion/DecodeText';
import Reveal from '../components/motion/Reveal';
import GhostText from '../components/lines/GhostText';
import {
  BracketTitle,
  Swoosh,
  MicroTextBand,
  SlabLabel,
  GlitchSlivers,
} from '../components/poster';
import PalaceFeature from '../components/PalaceFeature';
import { useTheme } from '../lib/theme';
import { useCopy } from '../lib/copy';
import './Home.css';

export default function Home() {
  const theme = useTheme();
  const c = useCopy();
  const [booting, setBooting] = useState(() => {
    if (typeof window === 'undefined') return false;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return false;
    return !sessionStorage.getItem('archive_booted');
  });

  useEffect(() => {
    if (!booting) return;

    const timer = setTimeout(() => {
      setBooting(false);
      sessionStorage.setItem('archive_booted', '1');
    }, 1600);

    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        setBooting(false);
        sessionStorage.setItem('archive_booted', '1');
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [booting]);

  const handleSkipBoot = () => {
    setBooting(false);
    sessionStorage.setItem('archive_booted', '1');
  };

  return (
    <div className="home-wrapper">
      {/* Boot intro (M12) */}
      {booting && (
        <div
          className="home__boot"
          onClick={handleSkipBoot}
          role="button"
          tabIndex={0}
          aria-label="Skip initialization"
        >
          <div className="home__boot-line" />
          <DecodeText
            text={c.home.bootText}
            duration={800}
            className="home__boot-text"
          />
          <span className="home__boot-skip">{c.home.bootSkip}</span>
        </div>
      )}

      <main className="home">
        {/* ── Poster hero ── */}
        <section className="poster">
          <MicroTextBand
            text={c.home.bandTop}
            repeat={10}
            className="poster__band poster__band--top"
          />

          <div className="poster__meta">
            <SlabLabel>{c.home.count(characters.length)}</SlabLabel>
            <span className="poster__meta-code">
              <DecodeText text={c.home.metaCode} duration={500} delay={120} />
            </span>
            <GlitchSlivers />
          </div>

          <div className="poster__headline">
            <p className="poster__kicker">
              <DecodeText text={c.home.kicker} duration={420} delay={80} />
            </p>

            <BracketTitle className="poster__title">
              <DecodeText text={c.home.title} duration={620} delay={220} />
            </BracketTitle>

            <Swoosh className="poster__swoosh" delay={0.35} />

            <GhostText size="clamp(72px, 16vw, 240px)" hatched className="poster__ghost">
              ARCHIVE
            </GhostText>
          </div>

          <Reveal delay={0.35} className="poster__desc">
            <p>{c.home.desc}</p>
          </Reveal>

          <Reveal delay={0.45} className="poster__actions">
            <Button to="/archive" variant="primary">
              {c.home.cta[0]} <span aria-hidden="true">→</span>
            </Button>
            <Button to="/about" variant="secondary">
              {c.home.cta[1]} <span aria-hidden="true">↗</span>
            </Button>
            <Button to="/projects" variant="secondary">
              {c.home.cta[2]} <span aria-hidden="true">↗</span>
            </Button>
          </Reveal>

          {theme === 'palace' && <PalaceFeature />}

          <MicroTextBand
            text={c.home.bandBottom}
            repeat={10}
            className="poster__band poster__band--bottom"
            reverse
          />
        </section>

        {/* Footer status strip */}
        <div className="home__status-strip">
          <div className="home__status-item">
            <span className="home__status-dot" aria-hidden="true" />
            <span>{c.home.status[0]}</span>
          </div>
          <div className="home__status-item">
            <span>{c.home.status[1]}</span>
          </div>
          <div className="home__status-item">
            <span>{c.home.status[2]}</span>
          </div>
        </div>
      </main>
    </div>
  );
}
