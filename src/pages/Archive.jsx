import { useState, useCallback, useMemo, memo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import CharacterCard from '../components/CharacterCard';
import BannerCard from '../components/BannerCard';
import StageViewer from '../components/StageViewer';
import DecodeText from '../components/motion/DecodeText';
import Reveal from '../components/motion/Reveal';
import characters from '../data/characters.json';
import banners from '../data/banners.json';
import GhostText from '../components/lines/GhostText';
import { playTick, playSnap } from '../lib/sfx';
import './Archive.css';

const MemoizedCharacterCard = memo(CharacterCard);
const MemoizedBannerCard = memo(BannerCard);

const SORT_OPTIONS = [
  { id: 'index', label: '001→031' },
  { id: 'latest', label: 'LATEST' },
  { id: 'name', label: 'A→Z' },
];

const FORMAT_OPTIONS = [
  { id: 'all', label: 'ALL' },
  { id: 'standard', label: 'STANDARD' },
  { id: 'wide', label: 'WIDE' },
];

const standardCount = characters.filter((c) => !c.isWiderDesign).length;
const wideCount = characters.filter((c) => Boolean(c.isWiderDesign)).length;

export default function Archive() {
  const [params, setParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('index');
  const [formatFilter, setFormatFilter] = useState('all');

  // Both the tab and the open entry live in the URL, so a shared link lands on
  // exactly what the sender saw: /archive?tab=banner&banner=1
  const entryParam = params.get('entry');
  const bannerParam = params.get('banner');
  // An open banner implies the banner tab; otherwise trust ?tab=, default archive.
  const activeTab = bannerParam || params.get('tab') === 'banner' ? 'banner' : 'archive';
  const selected = useMemo(
    () => (entryParam ? characters.find((c) => c.number === entryParam) || null : null),
    [entryParam]
  );
  const selectedBanner = useMemo(
    () => (bannerParam ? banners.find((b) => String(b.id) === bannerParam) || null : null),
    [bannerParam]
  );

  const handleSetSelected = useCallback(
    (char) => {
      playSnap();
      setParams({ entry: char.number }, { replace: true });
    },
    [setParams]
  );
  const handleSetSelectedBanner = useCallback(
    (banner) => {
      playSnap();
      setParams({ tab: 'banner', banner: String(banner.id) }, { replace: true });
    },
    [setParams]
  );
  const closeModal = useCallback(
    () => setParams(activeTab === 'banner' ? { tab: 'banner' } : {}, { replace: true }),
    [setParams, activeTab]
  );
  const handleTabChange = useCallback(
    (tab) => {
      playTick();
      // Switching tabs closes any open entry and keeps the tab in the URL.
      setParams(tab === 'banner' ? { tab: 'banner' } : {}, { replace: true });
      setSearchQuery('');
    },
    [setParams]
  );

  // Filter & sort characters
  const filteredCharacters = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    const list = characters.filter((char) => {
      if (formatFilter === 'wide' && !char.isWiderDesign) return false;
      if (formatFilter === 'standard' && char.isWiderDesign) return false;
      if (!query) return true;
      return (
        (char.name || '').toLowerCase().includes(query) ||
        (char.quote || '').toLowerCase().includes(query) ||
        (char.number || '').toLowerCase().includes(query)
      );
    });

    if (sortBy === 'latest') {
      return [...list].sort((a, b) => Number(b.number) - Number(a.number));
    }
    if (sortBy === 'name') {
      return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }
    return list;
  }, [searchQuery, formatFilter, sortBy]);

  // Filter banners
  const filteredBanners = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return banners;
    return banners.filter(banner =>
      (banner.title || '').toLowerCase().includes(query) ||
      (banner.description || '').toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const isCharacterTab = activeTab === 'archive';
  const isSearching = searchQuery.trim().length > 0;
  const isFlatList = isSearching || formatFilter !== 'all' || sortBy !== 'index';
  const showCharacterGrid = isCharacterTab;
  const showBannerGrid = !isCharacterTab;
  const noResults = (isSearching || formatFilter !== 'all') && (
    (showCharacterGrid && filteredCharacters.length === 0) ||
    (showBannerGrid && filteredBanners.length === 0)
  );

  const visible = isCharacterTab ? filteredCharacters : filteredBanners;
  const collection = isCharacterTab ? characters : banners;
  const range = visible.length ? `${visible[0].number ?? visible[0].id}–${visible.at(-1).number ?? visible.at(-1).id}` : '—';
  const chapters = isFlatList
    ? [filteredCharacters]
    : Array.from({ length: Math.ceil(filteredCharacters.length / 8) }, (_, i) =>
      filteredCharacters.slice(i * 8, i * 8 + 8)
    );

  const handleRandom = useCallback(() => {
    if (isCharacterTab) {
      const pool = filteredCharacters.length ? filteredCharacters : characters;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) handleSetSelected(pick);
    } else {
      const pool = filteredBanners.length ? filteredBanners : banners;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) handleSetSelectedBanner(pick);
    }
  }, [isCharacterTab, filteredCharacters, filteredBanners, handleSetSelected, handleSetSelectedBanner]);

  const jumpToChapter = (secId) => {
    playTick();
    document.getElementById(secId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Paging: the viewer owns the arrow keys, these callbacks own the URL.
  const selectedIndex = selected
    ? filteredCharacters.findIndex((c) => c.number === selected.number)
    : -1;
  const bannerIndex = selectedBanner
    ? filteredBanners.findIndex((b) => String(b.id) === String(selectedBanner.id))
    : -1;

  const goPrev = useCallback(() => {
    if (selectedIndex > 0) {
      setParams({ entry: filteredCharacters[selectedIndex - 1].number }, { replace: true });
    }
  }, [selectedIndex, filteredCharacters, setParams]);

  const goNext = useCallback(() => {
    if (selectedIndex >= 0 && selectedIndex < filteredCharacters.length - 1) {
      setParams({ entry: filteredCharacters[selectedIndex + 1].number }, { replace: true });
    }
  }, [selectedIndex, filteredCharacters, setParams]);

  const goPrevBanner = useCallback(() => {
    if (bannerIndex > 0) {
      setParams(
        { tab: 'banner', banner: String(filteredBanners[bannerIndex - 1].id) },
        { replace: true }
      );
    }
  }, [bannerIndex, filteredBanners, setParams]);

  const goNextBanner = useCallback(() => {
    if (bannerIndex >= 0 && bannerIndex < filteredBanners.length - 1) {
      setParams(
        { tab: 'banner', banner: String(filteredBanners[bannerIndex + 1].id) },
        { replace: true }
      );
    }
  }, [bannerIndex, filteredBanners, setParams]);

  // Announce entry changes to screen readers (arrow-key navigation is silent otherwise).
  // Derived during render — a live region announces on DOM text change, no state needed.
  const announce = selected
    ? `Entry ${selected.number}, ${selected.name}`
    : selectedBanner
      ? `Banner ${selectedBanner.title}`
      : '';

  const formatCounts = {
    all: characters.length,
    standard: standardCount,
    wide: wideCount,
  };

  return (
    <div className="archive-wrapper">
      <main className="archive">
        {/* Console Header */}
        <header className="archive__header">
          <div className="archive__top-meta">
            <span className="archive__status-label">
              <span className="archive__status-dot" />
              DATABASE // SEC-01 // OPERATOR_REGISTRY
            </span>
            <span className="archive__ver">VER: 2.4.0 // STABLE</span>
          </div>

          <div className="archive__header-main">
            <span className="archive__ghost" aria-hidden="true"><GhostText size="clamp(72px, 12vw, 150px)">{String(collection.length).padStart(2, '0')}</GhostText></span>
            <div className="archive__title-block">
              <span className="archive__eyebrow">// ARCHIVE COLLECTION</span>
              <h1 className="archive__title">
                <DecodeText text="OPERATOR FILES" duration={550} />
                <span className="archive__title-signal">.</span>
              </h1>
            </div>
          </div>

          {/* Controls Row: Segmented Tabs & Search Input */}
          <div className="archive__controls-row">
            <div className="archive__tabs" role="tablist">
              <button
                className={`archive__tab ${showCharacterGrid ? 'archive__tab--active' : ''}`}
                onClick={() => handleTabChange('archive')}
                role="tab"
                aria-selected={showCharacterGrid}
              >
                {showCharacterGrid && (
                  <motion.div
                    className="archive__tab-indicator"
                    layoutId="activeTabIndicator"
                    transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                  />
                )}
                <span>OPERATORS</span>
                <span className="archive__tab-count">[{characters.length}]</span>
              </button>

              <button
                className={`archive__tab ${showBannerGrid ? 'archive__tab--active' : ''}`}
                onClick={() => handleTabChange('banner')}
                role="tab"
                aria-selected={showBannerGrid}
              >
                {showBannerGrid && (
                  <motion.div
                    className="archive__tab-indicator"
                    layoutId="activeTabIndicator"
                    transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                  />
                )}
                <span>BANNERS</span>
                <span className="archive__tab-count">[{banners.length}]</span>
              </button>
            </div>

            <div className="archive__tools-right">
              <button
                type="button"
                className="archive__random-btn"
                onClick={handleRandom}
                aria-label="Open a random dossier"
              >
                <span aria-hidden="true">⚄</span>
                <span>RANDOM</span>
              </button>

              {/* Terminal Style Search */}
              <div className="archive__search-box">
                <span className="archive__search-prompt">&gt;</span>
                <input
                  id="archive-search"
                  name="archive-search"
                  type="text"
                  className="archive__search-input"
                  placeholder={showCharacterGrid ? 'SEARCH_OPERATORS...' : 'SEARCH_BANNERS...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Filter archive entries"
                />
                {isSearching ? (
                  <button
                    className="archive__search-clear"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                ) : (
                  <kbd className="archive__search-kbd" aria-hidden="true">/</kbd>
                )}
              </div>
            </div>
          </div>

          {/* Filter & Sort Strip (Operators tab) */}
          {isCharacterTab && (
            <div className="archive__subcontrols">
              <div className="archive__chips" role="group" aria-label="Filter by format">
                <span className="archive__chip-label">FORMAT //</span>
                {FORMAT_OPTIONS.map((opt) => {
                  const active = formatFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`archive__chip${active ? ' archive__chip--active' : ''}`}
                      onClick={() => {
                        playTick();
                        setFormatFilter(opt.id);
                      }}
                      aria-pressed={active}
                    >
                      {opt.label} [{formatCounts[opt.id]}]
                    </button>
                  );
                })}
              </div>

              <div className="archive__chips" role="group" aria-label="Sort operators">
                <span className="archive__chip-label">SORT //</span>
                {SORT_OPTIONS.map((opt) => {
                  const active = sortBy === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`archive__chip${active ? ' archive__chip--active' : ''}`}
                      onClick={() => {
                        playTick();
                        setSortBy(opt.id);
                      }}
                      aria-pressed={active}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Counts & Chapter Quick-Jump */}
          <div className="archive__meta-bar">
            <div className="archive__counts" role="status">
              SHOWING {visible.length}/{collection.length} {isCharacterTab ? 'OPERATORS' : 'BANNERS'} · {isCharacterTab && sortBy !== 'index' ? `SORT ${sortBy.toUpperCase()}` : `RANGE ${range}`}
            </div>

            {isCharacterTab && !isFlatList && chapters.length > 1 && (
              <nav className="archive__jump" aria-label="Jump to section">
                <span className="archive__chip-label">JUMP_TO //</span>
                {chapters.map((_, idx) => {
                  const secNum = String(idx + 1).padStart(2, '0');
                  return (
                    <button
                      key={secNum}
                      type="button"
                      className="archive__jump-btn"
                      onClick={() => jumpToChapter(`sec-${secNum}`)}
                    >
                      SEC-{secNum}
                    </button>
                  );
                })}
              </nav>
            )}
          </div>
        </header>

        {/* Content Section */}
        <section className="archive__section">
          {!noResults && (
            <span className="archive__dossier">
              {isCharacterTab ? 'DOSSIER / COLLECTION INDEX' : 'DOSSIER / BANNER INDEX'}
            </span>
          )}

          {/* Empty State */}
          {noResults && (
            <div className="archive__empty">
              <span className="archive__empty-code">SIGNAL_LOST // 0 MATCHES</span>
              <p className="archive__empty-text">
                No dossiers match query: &ldquo;{searchQuery || formatFilter}&rdquo;
              </p>
              <button
                className="ui-btn ui-btn--secondary"
                onClick={() => {
                  setSearchQuery('');
                  setFormatFilter('all');
                }}
              >
                RESET QUERY
              </button>
            </div>
          )}

          {/* Character Grid */}
          {showCharacterGrid && !noResults && (
            <div className="archive__chapters">
              {chapters.map((chapter, section) => {
                const secNum = String(section + 1).padStart(2, '0');
                return (
                  <section key={section} id={!isFlatList ? `sec-${secNum}` : undefined} className="archive__chapter">
                    {!isFlatList && (
                      <h2 className="archive__chapter-title">
                        <span>SEC-{secNum} / {chapter[0].number}–{chapter.at(-1).number}</span>
                        <GhostText size="56px">{secNum}</GhostText>
                      </h2>
                    )}
                    <motion.div layout className="archive__grid">
                      {chapter.map((char, i) => (
                        <Reveal
                          key={char.id}
                          delay={Math.min(i * 0.04, 0.3)}
                          className={
                            char.isWiderDesign ? 'archive__cell archive__cell--wide' : 'archive__cell'
                          }
                        >
                          <MemoizedCharacterCard
                            character={char}
                            index={i}
                            onClick={handleSetSelected}
                          />
                        </Reveal>
                      ))}
                    </motion.div>
                  </section>
                );
              })}
            </div>
          )}

          {/* Banner Grid */}
          {showBannerGrid && !noResults && (
            <motion.div layout className="archive__grid archive__grid--banner">
              {filteredBanners.map((banner, i) => (
                <Reveal key={banner.id} delay={Math.min(i * 0.06, 0.3)}>
                  <MemoizedBannerCard
                    banner={banner}
                    index={i}
                    onClick={handleSetSelectedBanner}
                  />
                </Reveal>
              ))}
            </motion.div>
          )}
        </section>

        {/* Live region so arrow-key stepping is announced */}
        <span className="visually-hidden" role="status" aria-live="polite">
          {announce}
        </span>

        {/* Stage viewer (Phase E) replaces the two modals */}
        <AnimatePresence mode="wait">
          {selected && (
            <StageViewer
              key="operator-stage"
              kind="operator"
              entry={selected}
              index={selectedIndex}
              total={filteredCharacters.length}
              entries={filteredCharacters}
              onSelect={handleSetSelected}
              onClose={closeModal}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}
          {selectedBanner && (
            <StageViewer
              key="banner-stage"
              kind="banner"
              entry={selectedBanner}
              index={bannerIndex}
              total={filteredBanners.length}
              entries={filteredBanners}
              onSelect={handleSetSelectedBanner}
              onClose={closeModal}
              onPrev={goPrevBanner}
              onNext={goNextBanner}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}