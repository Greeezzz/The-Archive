import { useState } from 'react';
import characters from '../data/characters.json';
import DecodeText from '../components/motion/DecodeText';
import Reveal from '../components/motion/Reveal';
import { DashRule, Frame, GhostText } from '../components/lines';
import GithubActivity from '../components/GithubActivity';
import { useCopy } from '../lib/copy';
import './About.css';


const socials = [
  { label: 'Twitter / X', href: 'https://x.com/reezz47190', tag: 'X' },
  { label: 'Instagram', href: 'https://www.instagram.com/chelokebab10k/', tag: 'IG' },
  { label: 'GitHub', href: 'https://github.com/Greeezzz', tag: 'GH' },
];

const GITHUB_AVATAR = 'https://github.com/Greeezzz.png?size=600';

export default function About() {
  const c = useCopy();
  // 0 = live GitHub avatar, 1 = local backup, 2 = text fallback
  const [imgStage, setImgStage] = useState(0);

  return (
    <div className="about-wrapper">
      <div className="about">
        {/* ── Console header ── */}
        <header className="about__header">
          <div className="about__top-meta">
            <span className="about__status-label">
              <span className="about__status-dot" aria-hidden="true" />
              {c.about.status}
            </span>
            <span>{c.about.clearance}</span>
          </div>

          <div className="about__title-block">
            <span className="about__eyebrow">{c.about.eyebrow}</span>
            <h1 className="about__title">
              <DecodeText text="CHELO ARUNG S." duration={600} />
            </h1>
            <GhostText size="clamp(72px, 14vw, 200px)" className="about__ghost">
              05
            </GhostText>
          </div>
        </header>

        <DashRule className="about__rule" />

        {/* ── Body: main column + aside ── */}
        <section className="about__content">
          <div className="about__main">
            <Reveal delay={0.1}>
              <Frame className="about__panel">
                <div className="about__panel-body">
                  <span className="about__field-label">{c.about.memo}</span>
                  <p className="about__bio">
                    Anak muda yang cinta bngt sama anime dan ngedit (boong si), trus pengen ngecoba
                    hal baru dngn story telling di design sendiri jir.
                  </p>
                  <blockquote className="about__quote">
                    &ldquo;Storytelling with design.&rdquo;
                  </blockquote>
                </div>
              </Frame>
            </Reveal>

            <Reveal delay={0.2} className="about__socials">
              <span className="about__field-label">{c.about.channels}</span>
              <div className="about__social-rows">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    className="about__social-row"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="about__social-tag">{s.tag}</span>
                    <span className="about__social-label">{s.label}</span>
                    <span className="about__social-arrow" aria-hidden="true">&#8599;</span>
                  </a>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="about__aside">
            <Reveal delay={0.25}>
              <Frame className="about__photo-panel">
                <div className="about__photo-wrap">
                  {imgStage < 2 ? (
                    <img
                      src={imgStage === 0 ? GITHUB_AVATAR : '/profile/profile.jpg'}
                      alt="Chelo Arung Samudro"
                      className="about__photo"
                      width={736}
                      height={736}
                      loading="lazy"
                      decoding="async"
                      onError={() => setImgStage((s) => s + 1)}
                    />
                  ) : (
                    <div className="about__photo-fallback">
                      <span>CHELO</span>
                    </div>
                  )}
                </div>
              </Frame>
              <div className="about__caption-bar">
                <span>{c.about.caption}</span>
                <span>{c.about.handle}</span>
              </div>
            </Reveal>

            <Reveal delay={0.35} className="about__stats-grid">
              {c.about.stats(characters.length).map((s) => (
                <div className="about__stat-card" key={s.label}>
                  <span className="about__stat-label">{s.label}</span>
                  <span className="about__stat-value">{s.value}</span>
                </div>
              ))}
            </Reveal>
          </div>
        </section>

        <DashRule className="about__rule" />
        <GithubActivity />
      </div>
    </div>
  );
}
