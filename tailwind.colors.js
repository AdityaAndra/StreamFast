/**
 * StreamFast's colours: the one place they're defined. tailwind.config.js turns them into classes
 * (bg-netflix-card, text-netflix-grey-400) and theme() values for index.css; app code that needs a
 * colour at runtime imports this file. See DESIGN.md for what each one is for.
 */
export default {
  'netflix-red': '#E50914',
  'netflix-red-dark': '#B20710',
  /** The red Sign In button on hover. */
  'netflix-red-hover': '#C11119',
  /** The StreamFast logo's red gradient (avatar): light top, deep bottom. */
  'netflix-red-light': '#FF4652',
  'netflix-red-deep': '#8F050D',
  /** The logo's off-white wordmark. */
  'netflix-logo-white': '#F5F5F1',
  'netflix-gray': '#808080',
  'netflix-bg': '#141414',
  'netflix-card': '#181818',
  'netflix-elevated': '#232323',
  'netflix-line': '#404040',
  'netflix-text': '#e5e5e5',
  'netflix-muted': '#b3b3b3',
  'netflix-green': '#46d369',
  /** "View all" next to row titles. */
  'netflix-link': '#54b9c5',
  /** IMDb's own yellow, for the IMDb rating badge. */
  imdb: '#f5c518',
  /** Neutral greys between the named surfaces above, lightest first. Use one of these instead of typing a grey. */
  'netflix-grey': {
    50: '#e8e8e8',
    100: '#dddddd',
    150: '#d2d2d2',
    200: '#bcbcbc',
    250: '#aaaaaa',
    300: '#a3a3a3',
    400: '#8c8c8c',
    500: '#646464',
    550: '#5a5a5a',
    600: '#4d4d4d',
    700: '#3a3a3a',
    750: '#333333',
    800: '#2f2f2f',
    850: '#2b2b2b',
    880: '#262626',
    920: '#1a1a1a',
    950: '#161616',
    970: '#111111',
    980: '#0d0d0d',
  },
};
