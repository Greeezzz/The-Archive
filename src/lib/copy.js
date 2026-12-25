import { useTheme } from './theme';

/**
 * Per-theme wording.
 *
 * Endfield speaks like a field terminal (SEC-01, OPERATOR, SYS.ONLINE).
 * Palace speaks like a gaslit city's gazette and ledger: case files, a curator,
 * a workshop, fables. Components read strings from here instead of hard-coding
 * them, so a theme switch changes the voice as well as the look.
 *
 * Keep every Endfield string byte-identical to what the components used before.
 */

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const roman = (n) => ROMAN[n - 1] ?? String(n);
const dateline = () =>
  new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const endfield = {
  nav: { home: 'Overview', archive: 'Registry', about: 'Personnel', projects: 'Deploys' },

  // route title card is a Palace-only transition
  transition: null,

  frame: {
    rail: 'THE ARCHIVE // TERMINAL',
    left: ['© 2026 CHELO', 'SYS.ONLINE'],
    scroll: (y) => `SCROLL: ${y}PX`,
    cell: 'ARCHIVE STAGE v2.4',
    menu: '// NAVIGATION',
    cmdBtn: 'CTRL+K // TERMINAL',
    toolsHeading: '// TERMINAL',
    cmdMenu: '>_ COMMAND PALETTE',
    sfxMenu: 'TERMINAL SFX',
  },

  cmd: {
    title: 'TERMINAL // COMMAND_PALETTE',
    placeholder: 'TYPE ROUTE, ENTRY NUMBER (007), OR OPERATOR NAME...',
    groups: { actions: 'ACTIONS', routes: 'ROUTES', operators: 'OPERATORS', banners: 'BANNERS' },
    emptyCode: 'SIGNAL_LOST // 0 MATCHES',
    emptyText: (q) => `No routes or dossiers match "${q}"`,
    footer: '[↑↓] NAVIGATE · [↵] EXECUTE · [ESC] ABORT',
    records: (shown, total) => `${shown} / ${total} RECORDS`,
    actions: {
      randomTitle: 'RANDOM DOSSIER',
      randomSub: 'Jump to a random operator file',
      sfxTitle: (on) => `TOGGLE TERMINAL SFX [${on ? 'ON' : 'OFF'}]`,
      sfxSub: 'Synthesized Web Audio interface clicks',
      themeTitle: (next) => `SWITCH STYLE → ${next.toUpperCase()}`,
      themeSub: (cur) => `Current style: ${cur}`,
    },
  },

  home: {
    bootText: 'INITIALIZING SYS.ONLINE // THE ARCHIVE',
    bootSkip: '[ CLICK / ESC TO SKIP ]',
    bandTop: 'THE ARCHIVE · GALLERY · OPERATOR FILES',
    bandBottom: 'THE ARCHIVE · EXHIBITION TERMINAL · 2026',
    count: (n) => `${n} OPERATOR DOSSIERS`,
    metaCode: 'SEC-00 // TERMINAL_ONLINE',
    kicker: 'A Curated Archive',
    title: 'OF CHARACTERS',
    desc: 'Each entry is a design study — an original character, a visual world, and a system language built from scratch. A focused study in craft, storytelling, and digital drafting.',
    cta: ['Browse Archive', 'Meet Creator', 'View Projects'],
    status: ['SYS.STATUS: OPERATIONAL', 'LOC: 07.24°S // 112.75°E', 'EST. 2026 // CHELO ARCHIVE'],
  },

  archive: {
    status: 'DATABASE // SEC-01 // OPERATOR_REGISTRY',
    ver: 'VER: 2.4.0 // STABLE',
    eyebrow: '// ARCHIVE COLLECTION',
    title: 'OPERATOR FILES',
    tabs: ['OPERATORS', 'BANNERS'],
    placeholder: (chars) => (chars ? 'SEARCH_OPERATORS...' : 'SEARCH_BANNERS...'),
    counts: (shown, total, chars, range) =>
      `SHOWING ${shown}/${total} ${chars ? 'OPERATORS' : 'BANNERS'} · SORT ${range}`,
    index: (chars) => (chars ? 'DOSSIER / COLLECTION INDEX' : 'DOSSIER / BANNER INDEX'),
    emptyCode: 'SIGNAL_LOST // 0 MATCHES',
    emptyText: (q) => `No dossiers match query: "${q}"`,
    reset: 'RESET QUERY',
    chapter: (section, first, last) =>
      `SEC-${String(section).padStart(2, '0')} / ${first}–${last}`,
    random: 'RANDOM',
    formatLabel: 'FORMAT //',
    sortLabel: 'SORT //',
    jumpLabel: 'JUMP_TO //',
    formats: { all: 'ALL', standard: 'STANDARD', wide: 'WIDE' },
    sorts: { index: (max) => `001→${max}`, latest: 'LATEST', name: 'A→Z' },
    secBtn: (n) => `SEC-${String(n).padStart(2, '0')}`,
  },

  about: {
    status: 'OPERATOR // PERSONNEL_DOSSIER',
    clearance: 'CLEARANCE: LEVEL_05',
    eyebrow: '// LEAD_ARCHITECT',
    memo: '// PERSONNEL_MEMO',
    channels: '// FREQUENCY_CHANNELS',
    caption: 'OPERATOR // CHELO',
    handle: 'HANDLE: CHELOKEBAB10K',
    stats: (n) => [
      { label: 'PROJECT', value: 'THE ARCHIVE' },
      { label: 'DISCIPLINE', value: 'DIGITAL CRAFT' },
      { label: 'OPERATORS', value: `${n} ACTIVE` },
      { label: 'CYCLE', value: '2025 – 2026' },
    ],
    github: {
      section: '// GITHUB_TELEMETRY',
      live: 'SYNCED',
      stale: 'CACHED',
      loading: 'QUERYING GITHUB API…',
      offline: 'SIGNAL_UNAVAILABLE // RATE_LIMITED',
      refresh: 'REFRESH',
      openProfile: 'GITHUB.COM/GREEEZZZ ↗',
      metrics: { commits: 'COMMITS', repos: 'REPOS', stars: 'STARS', followers: 'FOLLOWERS' },
      pulse: 'ACTIVITY_PULSE // 28D',
      languages: 'TOP_LANGUAGES',
      commitsTitle: 'RECENT_COMMITS',
      reposTitle: 'ACTIVE_REPOS',
      noCommits: 'No recent public commits cached.',
    },
  },

  projects: {
    status: 'DATABASE // SEC-02 // DEPLOYMENT_INDEX',
    ver: 'VER: 1.0.4 // STABLE',
    eyebrow: '// PROJECT_REGISTRY',
    diag: (n) => [
      ['SYSTEM', 'ACTIVE', true],
      ['DB_CONN', 'STABLE'],
      ['RECORDS', `${n} ENT`],
      ['LOC_IP', '127.0.0.1'],
    ],
    deployed: 'DEPLOYED [PUBLIC_APPS]',
    unreleased: 'UNRELEASED [INTERNAL_ARCHIVE]',
    hint: 'LIVE_PREVIEW',
    github: 'GITHUB',
    demo: 'LIVE_DEMO',
    source: 'Source Code',
    mountLive: '▶ MOUNT LIVE',
    unmountLive: '■ UNMOUNT',
    interact: 'INTERACT',
    lock: 'LOCK',
    liveSandbox: 'LIVE_SANDBOX',
    env: (e) => e,
    ref: (p) => p.sysRef,
  },

  notFound: {
    bandTop: 'SIGNAL LOST · 404 · SIGNAL LOST',
    bandBottom: 'SECTOR UNREACHABLE · NO CARRIER ·',
    meta: 'STATUS: ERROR_404 // SIGNAL_TERMINATED',
    slab: '// ERROR 404',
    title: 'SIGNAL LOST',
    desc: 'Dossier ini belum diarsipkan — atau sinyal transmisi terputus di sektor ini. Periksa kembali rute koordinat Anda.',
    cta: ['Return Home', 'Browse Archive'],
  },

  card: {
    entry: (n) => `ENTRY-${n}`,
    banner: (n) => `BANNER-${n}`,
  },

  stage: {
    top: (operator, num) => `${operator ? 'OPERATOR DOSSIER' : 'BANNER RECORD'} // ENTRY-${num}`,
    fields: { entry: '//Entry', name: '//Name', color: '//Color', palette: '//Palette', source: '//Source', ratio: '//Ratio', creator: '//Creator', instagram: '//Instagram' },
    transcript: '// TRANSCRIPT_LOG',
    share: 'COPY LINK',
    zoomHint: 'SCROLL / DBL-CLICK TO ZOOM',
    igPost: 'VIEW POST ↗',
    igProfile: '@CHELOKEBAB10K ↗',
    bottom: (operator) => `${operator ? 'OPERATOR_REGISTRY' : 'BANNER_SPEC'} // SEC-01`,
  },
};

const palace = {
  nav: { home: 'The Foyer', archive: 'Case Files', about: 'The Curator', projects: 'The Workshop' },

  // title card shown while the page turns: [title, caption]
  transition: {
    '/': ['The Foyer', 'A Gallery of Dark Fables'],
    '/archive': ['The Case Files', 'Index of Portraits'],
    '/about': ['The Curator', 'Notes from the Desk'],
    '/projects': ['The Workshop', 'Commissions & Curiosities'],
    fallback: ['Lost in the Fog', 'No such page'],
  },

  frame: {
    rail: 'The Archive · A Gallery of Fables',
    left: ['© 2026 Chelo', 'Gaslight Edition'],
    scroll: (y) => `Folio ${Math.floor(y / 700) + 1}`,
    cell: 'Vol. I · Late Edition',
    menu: 'The Directory',
    cmdBtn: 'Ctrl+K · Index',
    toolsHeading: 'Instruments',
    cmdMenu: 'The Index',
    sfxMenu: 'Chimes',
  },

  cmd: {
    title: 'The Grand Index',
    placeholder: 'Search rooms, case numbers, or portraits…',
    groups: { actions: 'Curiosities', routes: 'Rooms', operators: 'Case Files', banners: 'Posters' },
    emptyCode: 'Nothing in the index',
    emptyText: (q) => `No room or case file matches “${q}”`,
    footer: '↑↓ Browse · ↵ Open · Esc Close',
    records: (shown, total) => `${shown} of ${total} entries`,
    actions: {
      randomTitle: 'Draw a Random File',
      randomSub: 'Open a portrait chosen by chance',
      sfxTitle: (on) => `Interface Chimes · ${on ? 'On' : 'Off'}`,
      sfxSub: 'Subtle synthesized audio cues',
      themeTitle: (next) => `Switch Style · ${next}`,
      themeSub: (cur) => `Currently viewing ${cur}`,
    },
  },

  home: {
    bootText: 'Lighting the gas lamps…',
    bootSkip: '[ Click or Esc to enter ]',
    bandTop: 'THE ARCHIVE GAZETTE · LATE EDITION · TRAMS RUN TILL MIDNIGHT',
    bandBottom: 'ONCE UPON A TIME, IN A CITY OF GASLIGHT AND SILVER',
    count: (n) => `${n} Case Files`,
    metaCode: `Vol. I · ${dateline()}`,
    kicker: 'A Gallery of Dark Fables',
    title: 'FACES & FABLES',
    desc: 'Every entry is a case file from a gaslit city: one character, the fable that haunts them, and the visual language built around both. Part portrait, part storybook, entirely drawn by hand.',
    cta: ['Open the Case Files', 'Meet the Curator', 'Visit the Workshop'],
    status: ['The lamps are lit', 'LOC: 07.24°S · 112.75°E', 'Est. 2026 · Chelo Archive'],
  },

  archive: {
    status: 'The Ledger · Book I · Portraits',
    ver: 'Vol. I · Fully catalogued',
    eyebrow: 'The Collection',
    title: 'THE CASE FILES',
    tabs: ['PORTRAITS', 'POSTERS'],
    placeholder: (chars) => (chars ? 'Search the portraits…' : 'Search the posters…'),
    counts: (shown, total, chars, range) =>
      `Showing ${shown} of ${total} ${chars ? 'portraits' : 'posters'} · Folios ${range}`,
    index: (chars) => (chars ? 'Index of Portraits' : 'Index of Posters'),
    emptyCode: 'Nothing in the ledger',
    emptyText: (q) => `No case file matches “${q}”`,
    reset: 'Clear the search',
    chapter: (section, first, last) => `Chapter ${roman(section)} · ${first}–${last}`,
    random: 'Surprise me',
    formatLabel: 'Frame ·',
    sortLabel: 'Order ·',
    jumpLabel: 'Chapters ·',
    formats: { all: 'All', standard: 'Portrait', wide: 'Panorama' },
    sorts: { index: (max) => `001–${max}`, latest: 'Newest', name: 'A–Z' },
    secBtn: (n) => `Ch. ${roman(n)}`,
  },

  about: {
    status: 'The Curator’s File',
    clearance: 'Standing: Head Curator',
    eyebrow: 'Curator & Designer',
    memo: 'A Note from the Curator',
    channels: 'Correspondence',
    caption: 'The Curator · Chelo',
    handle: 'Handle: chelokebab10k',
    stats: (n) => [
      { label: 'House', value: 'The Archive' },
      { label: 'Craft', value: 'Digital Craft' },
      { label: 'Portraits', value: `${n} hung` },
      { label: 'Seasons', value: '2025 – 2026' },
    ],
    github: {
      section: 'The Ledger of Works',
      live: 'Live',
      stale: 'Cached',
      loading: 'Consulting the ledger…',
      offline: 'The telegraph is silent',
      refresh: 'Refresh',
      openProfile: 'Visit GitHub ↗',
      metrics: { commits: 'Commits', repos: 'Repositories', stars: 'Stars', followers: 'Followers' },
      pulse: 'Recent Chronicle · 28 Days',
      languages: 'Craft & Tongues',
      commitsTitle: 'Latest Entries',
      reposTitle: 'Active Folios',
      noCommits: 'No recent public entries recorded.',
    },
  },

  projects: {
    status: 'The Workshop · Book II · Works',
    ver: 'Vol. II · In progress',
    eyebrow: 'Commissions & Curiosities',
    diag: (n) => [
      ['Workshop', 'Open', true],
      ['Lamps', 'Lit'],
      ['Works', `${n} pieces`],
      ['Address', 'Home'],
    ],
    deployed: 'Open to the Public',
    unreleased: 'Still in the Workshop',
    hint: 'View live',
    github: 'GitHub',
    demo: 'Visit',
    source: 'Source Code',
    mountLive: '▶ Open live plate',
    unmountLive: '■ Close plate',
    interact: 'Interact',
    lock: 'Lock',
    liveSandbox: 'Live plate',
    env: (e) => ({ PROD_CLOUD: 'Live', LOCAL_DEV: 'In the workshop', DESKTOP_APP: 'Desktop' })[e] ?? e,
    ref: (p) => `No. ${p.number}`,
  },

  notFound: {
    bandTop: 'NO SUCH PAGE · 404 · THE TRAM DOES NOT STOP HERE',
    bandBottom: 'FOG ON THE LINE · NO TRAMS RUNNING',
    meta: 'Error 404 · The line is closed',
    slab: 'Error 404',
    title: 'LOST IN THE FOG',
    desc: 'Berkas ini belum tercatat di buku besar — atau kabut sudah menelan jalannya. Periksa kembali alamatnya.',
    cta: ['Back to the Foyer', 'Open the Case Files'],
  },

  card: {
    entry: (n) => `No. ${n}`,
    banner: (n) => `Poster ${n}`,
  },

  stage: {
    top: (operator, num) => `${operator ? 'Case file' : 'Poster plate'} · No. ${num}`,
    fields: { entry: 'No.', name: 'Name', color: 'Hue', palette: 'Swatches', source: 'Plate', ratio: 'Ratio', creator: 'Maker', instagram: 'Gallery' },
    transcript: 'Testimony',
    share: 'Share link',
    zoomHint: 'Scroll or double-click to inspect',
    igPost: 'View Post ↗',
    igProfile: '@chelokebab10k ↗',
    bottom: (operator) => `${operator ? 'The Ledger' : 'Poster specimens'} · Book I`,
  },
};

const COPY = { endfield, palace };

export function useCopy() {
  return COPY[useTheme()] ?? endfield;
}
