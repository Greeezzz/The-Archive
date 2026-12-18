import DecodeText from '../components/motion/DecodeText';
import Reveal from '../components/motion/Reveal';
import Tag from '../components/ui/Tag';
import Button from '../components/ui/Button';
import { DashRule, Frame, GhostText } from '../components/lines';
import { useCopy } from '../lib/copy';
import './Projects.css';

const deployedProjects = [
  {
    id: 'kaset',
    number: '001',
    name: 'Kaset',
    description: 'Landing page dan web app Kaset — platform koleksi & pemutar kaset digital dengan antarmuka interaktif.',
    tech: ['React', 'Vite', 'CSS'],
    github: 'https://github.com/Greeezzz/Kaset-E',
    demo: 'https://kaset.cheloarchive.my.id',
    color: '#F2DC13',
    sysRef: 'KASET_001',
    env: 'PROD_CLOUD',
  },
  {
    id: 'gacha-istri',
    number: '002',
    name: 'Gacha Legends',
    description: 'Sistem gacha berbasis probabilitas dengan pity system, rarity tier SSR/SR/R, dan koleksi karakter anime. Dibangun murni dari vanilla JS.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    github: 'https://github.com/Greeezzz/Gacha-Istri',
    demo: 'https://greeezzz.github.io/Gacha-Istri/',
    color: '#F4B8CC',
    sysRef: 'GACHA_002',
    env: 'PROD_CLOUD',
  },
  {
    id: 'waifu-card',
    number: '003',
    name: 'Waifu Card Battle',
    description: 'Turn-based card battle game dengan karakter anime, sistem DPS/SUB/BUF, battle log real-time, dan AI musuh. Vanilla JS murni.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    github: 'https://github.com/Greeezzz/Waifu-Card',
    demo: 'https://greeezzz.github.io/Waifu-Card/',
    color: '#7091F0',
    sysRef: 'CARD_003',
    env: 'PROD_CLOUD',
  },
  {
    id: 'eri',
    number: '006',
    name: 'Eri',
    description: 'Web downloader video TikTok, Instagram, dan Facebook. Tempel link, simpan videonya. Tampilan duotone editorial-manga, mobile-first, dengan label kualitas yang jujur: HD cuma kalau sumbernya memang HD.',
    tech: ['Next.js', 'TypeScript', 'Tailwind', 'Motion'],
    github: 'https://github.com/Greeezzz/Eri',
    demo: 'https://eri-wheat.vercel.app',
    color: '#F4B8CC',
    sysRef: 'ERI_006',
    env: 'PROD_CLOUD',
  },
];

const unreleasedProjects = [
  {
    id: 'neera',
    number: '004',
    name: 'Neera',
    description: 'Platform sosial media buatan sendiri karena bosen. Fitur post, follow, feed, dan interaksi antar user.',
    tech: ['Laravel', 'MySQL', 'Blade', 'Tailwind'],
    github: 'https://github.com/Greeezzz/Neera',
    color: '#F4B8CC',
    sysRef: 'SOCIAL_004',
    env: 'LOCAL_DEV',
  },
  {
    id: 'parkir-area-51',
    number: '005',
    name: 'Parkir Area 51',
    description: 'Sistem manajemen parkir — originally projek UKK sekolah. Fitur check-in/out kendaraan, laporan, dan manajemen slot.',
    tech: ['Laravel', 'MySQL', 'Blade'],
    github: 'https://github.com/Greeezzz/Parkir-Area-51',
    color: '#7091F0',
    sysRef: 'PARK_005',
    env: 'LOCAL_DEV',
  },
  {
    id: 'mota',
    number: '007',
    name: 'Mota',
    description: 'Editor dan player desktop untuk preset Alight Motion. Baca file preset-nya, lalu mainkan dengan timing, easing, dan layer yang sama. Editor-nya udah punya keyframe, efek, masking, dan export video.',
    tech: ['Rust', 'wgpu', 'GPUI'],
    github: 'https://github.com/Greeezzz/Mota',
    color: '#7091F0',
    sysRef: 'MOTA_007',
    env: 'DESKTOP_APP',
  },
];

export default function Projects() {
  const c = useCopy();
  return (
    <div className="projects-wrapper">
      <main className="projects">
        {/* ── Console header ── */}
        <header className="projects__header">
          <div className="projects__top-meta">
            <span className="projects__status-label">
              <span className="projects__status-dot" aria-hidden="true" />
              {c.projects.status}
            </span>
            <span>{c.projects.ver}</span>
          </div>

          <div className="projects__header-main">
            <div className="projects__title-block">
              <span className="projects__eyebrow">{c.projects.eyebrow}</span>
              <h1 className="projects__title">
                <DecodeText text="WHAT I BUILT" duration={550} />
              </h1>
              <p className="projects__subtitle">
                Mostly bikin karena penasaran, bosen, atau kena deadline sekolah.
              </p>
              <GhostText size="clamp(64px, 12vw, 170px)" className="projects__ghost">
                {String(deployedProjects.length + unreleasedProjects.length).padStart(2, '0')}
              </GhostText>
            </div>

            <div className="projects__diag-box">
              {c.projects
                .diag(deployedProjects.length + unreleasedProjects.length)
                .map(([key, val, active]) => (
                  <div className="projects__diag-line" key={key}>
                    <span className="projects__diag-key">{key}</span>
                    <span
                      className={`projects__diag-val ${active ? 'projects__diag-val--active' : ''}`.trim()}
                    >
                      {val}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </header>

        <DashRule className="projects__rule" />

        {/* ── Deployed ── */}
        <section className="projects__section">
          <div className="projects__section-header">
            <span className="projects__section-label">{c.projects.deployed}</span>
            <span className="projects__section-count">[{deployedProjects.length}]</span>
          </div>

          <div className="projects__grid">
            {deployedProjects.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.1}>
                <article className="pcard">
                  <Frame className="pcard__frame" hoverable={false}>
                    <a
                      href={p.demo}
                      target="_blank"
                      rel="noreferrer"
                      className="pcard__preview-wrap"
                      aria-label={`Buka live preview ${p.name}`}
                    >
                      <iframe
                        src={p.demo}
                        title={`${p.name} live preview`}
                        className="pcard__preview"
                        loading="lazy"
                        sandbox="allow-scripts allow-same-origin"
                        tabIndex={-1}
                      />
                      <div className="pcard__badge">
                        <Tag variant="signal">{c.projects.env(p.env)}</Tag>
                      </div>
                      <span className="pcard__preview-hint" aria-hidden="true">
                        {c.projects.hint} &#8599;
                      </span>
                    </a>

                    <div className="pcard__info">
                      <div className="pcard__meta-bar">
                        <span className="pcard__sysref">{c.projects.ref(p)}</span>
                        <div className="pcard__links">
                          <a
                            href={p.github}
                            target="_blank"
                            rel="noreferrer"
                            className="pcard__link"
                          >
                            {c.projects.github} &#8599;
                          </a>
                          <a
                            href={p.demo}
                            target="_blank"
                            rel="noreferrer"
                            className="pcard__link"
                          >
                            {c.projects.demo} &#8599;
                          </a>
                        </div>
                      </div>

                      <h2 className="pcard__name">{p.name}</h2>
                      <p className="pcard__desc">{p.description}</p>

                      <div className="pcard__tech">
                        {p.tech.map((t) => (
                          <Tag key={t} variant="default">
                            {t}
                          </Tag>
                        ))}
                      </div>
                    </div>
                  </Frame>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Unreleased ── */}
        <section className="projects__section">
          <div className="projects__section-header">
            <span className="projects__section-label">{c.projects.unreleased}</span>
            <span className="projects__section-count">[{unreleasedProjects.length}]</span>
          </div>

          <div className="projects__list">
            {unreleasedProjects.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.1}>
                <div className="prow">
                  <div className="prow__left">
                    <div className="prow__meta">
                      <Tag variant="default">{c.projects.env(p.env)}</Tag>
                      <span className="prow__sysref">{c.projects.ref(p)}</span>
                    </div>

                    <h2 className="prow__name">{p.name}</h2>
                    <p className="prow__desc">{p.description}</p>

                    <div className="prow__tech">
                      {p.tech.map((t) => (
                        <Tag key={t} variant="default">
                          {t}
                        </Tag>
                      ))}
                    </div>
                  </div>

                  <div className="prow__right">
                    <Button href={p.github} variant="secondary">
                      {c.projects.source} <span aria-hidden="true">&#8599;</span>
                    </Button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
