import DecodeText from '../components/motion/DecodeText';
import Button from '../components/ui/Button';
import GhostText from '../components/lines/GhostText';
import { BracketTitle, SlabLabel, MicroTextBand, GlitchSlivers } from '../components/poster';
import { useCopy } from '../lib/copy';
import './NotFound.css';

export default function NotFound() {
  const c = useCopy();
  return (
    <div className="notfound-wrapper">
      <main className="notfound">
        <MicroTextBand
          text={c.notFound.bandTop}
          repeat={9}
          className="notfound__band"
        />

        <div className="notfound__meta">
          <span className="notfound__alert-dot" aria-hidden="true" />
          <span>{c.notFound.meta}</span>
          <GlitchSlivers />
        </div>

        <div className="notfound__headline">
          <GhostText size="clamp(120px, 30vw, 340px)" className="notfound__ghost">
            404
          </GhostText>

          <SlabLabel className="notfound__slab">{c.notFound.slab}</SlabLabel>

          <BracketTitle className="notfound__title">
            <DecodeText text={c.notFound.title} duration={600} />
          </BracketTitle>
        </div>

        <div className="notfound__desc-box">
          <p>{c.notFound.desc}</p>
        </div>

        <div className="notfound__actions">
          <Button to="/" variant="primary">
            {c.notFound.cta[0]} <span aria-hidden="true">→</span>
          </Button>
          <Button to="/archive" variant="secondary">
            {c.notFound.cta[1]} <span aria-hidden="true">↗</span>
          </Button>
        </div>

        <MicroTextBand
          text={c.notFound.bandBottom}
          repeat={9}
          className="notfound__band notfound__band--bottom"
          reverse
        />
      </main>
    </div>
  );
}
