import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import characters from '../data/characters.json';
import Button from '../components/ui/Button';
import DecodeText from '../components/motion/DecodeText';
import Reveal from '../components/motion/Reveal';
import { Frame, GhostText, ScanLine } from '../components/lines';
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
import { playTick, playSnap } from '../lib/sfx';
import './Home.css';

// Curated showcase starting from latest entries so first impression highlights newest craft.
const FEATURED_NUMBERS = ['038', '037', '036', '035', '034', '033', '032', '031', '030', '029', '007', '003', '001'];
const featuredList = FEATURED_NUMBERS.map((num) =>
  characters.find((c) => c.number === num),
).filter(Boolean);
const showcasePool = featuredList.length ? featuredList : characters;

export default function Home() {
  const theme = useTheme();
  const c = useCopy();
  const shouldReduceMotion = useReducedMotion();
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [imgError, setImgError] = useState(false);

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

  const featured = showcasePool[featuredIdx] || characters[0];

  const stepFeatured = (delta) => {
    playTick();
    setImgError(false);
    setFeaturedIdx((i) => (i + delta + showcasePool.length) % showcasePool.length);
  };

  const shuffleFeatured = () => {
    playSnap();
    setImgError(false);
    if (showcasePool.length <= 1) return;
    let next = featuredIdx;
    while (next === featuredIdx) {
      next = Math.floor(Math.random() * showcasePool.length);
    }
    setFeaturedIdx(next);
  };

  const headlineContent = (
    <div className="poster__headline">
      <p className="poster__kicker">
        <DecodeText text={c.home.kicker} duration={420} delay={80} />
      </p>

      <BracketTitle className="poster__title">
        <DecodeText text={c.home.title} duration={620} delay={220} />
      </BracketTitle>

      <Swoosh className="poster__swoosh" delay={0.35} />

      <GhostText size="clamp(72px, 14vw, 220px)" hatched className="poster__ghost">
        ARCHIVE
      </GhostText>
    </div>
  );

  const descContent = (
    <Reveal delay={0.35} className="poster__desc">
      <p>{c.home.desc}</p>
    </Reveal>
  );

  const actionsContent = (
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
  );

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

      <div className="home">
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

          {theme === 'palace' ? (
            <>
              {headlineContent}
              {descContent}
              {actionsContent}
              <PalaceFeature />
            </>
          ) : (
            <div className="poster__grid">
              <div className="poster__copy-col">
                {headlineContent}
                {descContent}
                {actionsContent}
              </div>

              {/* Featured Dossier Cutout (Endfield) */}
              {featured && (
                <Reveal delay={0.25} className="poster__showcase-col">
                  <Frame
                    className="poster__showcase"
                    style={{ '--entry': featured.color || 'var(--ink-mute)' }}
                  >
                    <div className="poster__showcase-top">
                      <span className="poster__showcase-label">
                        FEATURED // ENTRY-{featured.number}
                      </span>
                      <span
                        className="poster__showcase-swatch"
                        style={{ background: featured.color || 'var(--ink)' }}
                        title={featured.color}
                        aria-hidden="true"
                      />
                    </div>

                    <Link
                      to={`/archive?entry=${featured.number}`}
                      className="poster__showcase-art"
                      onClick={() => playSnap()}
                      aria-label={`Open dossier ${featured.number}: ${featured.name}`}
                    >
                      <ScanLine key={featured.number} active={!shouldReduceMotion} />
                      {!imgError ? (
                        <img
                          key={featured.image}
                          src={featured.image}
                          srcSet={`${featured.image.replace('/characters/', '/characters/480/')} 480w, ${featured.image} 900w`}
                          sizes="(max-width: 960px) 90vw, 340px"
                          alt={featured.name}
                          className="poster__showcase-img"
                          width={900}
                          height={1126}
                          decoding="async"
                          onError={() => setImgError(true)}
                        />
                      ) : (
                        <div className="poster__showcase-fallback">
                          <span>{featured.number}</span>
                        </div>
                      )}
                      <span className="poster__showcase-open" aria-hidden="true">
                        OPEN DOSSIER ↗
                      </span>
                    </Link>

                    <div className="poster__showcase-meta">
                      <div className="poster__showcase-identity">
                        <span className="poster__showcase-name">{featured.name}</span>
                        <span className="poster__showcase-quote">
                          &ldquo;{featured.quote}&rdquo;
                        </span>
                      </div>

                      <div className="poster__showcase-controls" role="group" aria-label="Featured entry controls">
                        <button
                          type="button"
                          className="poster__showcase-btn"
                          onClick={() => stepFeatured(-1)}
                          aria-label="Previous featured entry"
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          className="poster__showcase-btn poster__showcase-btn--wide"
                          onClick={shuffleFeatured}
                          aria-label="Shuffle featured entry"
                        >
                          SHUFFLE
                        </button>
                        <button
                          type="button"
                          className="poster__showcase-btn"
                          onClick={() => stepFeatured(1)}
                          aria-label="Next featured entry"
                        >
                          ›
                        </button>
                      </div>
                    </div>
                  </Frame>
                </Reveal>
              )}
            </div>
          )}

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
          {theme !== 'palace' && (
            <div className="home__status-item">
              <span>[ PRESS CTRL+K FOR TERMINAL ]</span>
            </div>
          )}
          <div className="home__status-item">
            <span>{c.home.status[1]}</span>
          </div>
          <div className="home__status-item">
            <span>{c.home.status[2]}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
