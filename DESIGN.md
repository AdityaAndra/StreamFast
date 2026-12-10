# StreamFast design system

StreamFast is a Netflix-style site for browsing and watching movies and TV shows. The look follows Netflix on purpose: dark surfaces, one red accent, big artwork, rows of cards. This file records the tokens and patterns the code already uses, so new work matches them.

Tokens live in `tailwind.config.js`. In Tailwind classes use the token name (`bg-netflix-card`, `text-netflix-muted`). In `index.css` use `theme('colors.netflix-card')`. Don't type the hex value directly.

## Colour

| Token | Value | Used for |
|---|---|---|
| `netflix-bg` | `#141414` | Page background, scrollbar track, the end of the hero fade |
| `netflix-card` | `#181818` | Menus, hover previews, dropdown options, small round buttons |
| `netflix-dark` | `#181818` | Same value as `netflix-card`; prefer `netflix-card` for surfaces |
| `netflix-elevated` | `#232323` | Card placeholders while artwork loads, raised panels |
| `netflix-line` | `#404040` | Borders and dividers |
| `netflix-text` | `#e5e5e5` | Body text |
| `netflix-muted` | `#b3b3b3` | Secondary text, inactive filters |
| `netflix-gray` | `#808080` | Footer text and links (4.66:1 on `netflix-bg`, the lowest contrast allowed) |
| `netflix-red` | `#E50914` | The single accent: Top 10 badges, the CAM flag, watch-progress bars |
| `netflix-red-dark` | `#B20710` | Pressed / hover state of red |
| `netflix-green` | `#46d369` | Match / positive indicators |

White (`#fff`) is the main text and button colour on artwork and isn't a token.

### Values not yet tokenised

These appear as typed-in values. They're close to a token but not equal, so they were left as they are. Decide per case whether to add a token or switch to the nearest one.

- `rgba(20, 20, 20, x)`: `netflix-bg` with transparency (arrows, gradients, sound buttons). Tailwind: `bg-netflix-bg/50`.
- `#8c8c8c`: search placeholder and recent-search icons (header).
- `#4d4d4d`: pager dots, progress tracks, hover-preview buttons.
- `#bcbcbc`, `#646464`: hover-preview secondary text.
- `#2b2b2b` → `#151515` / `#161616`: card gradient when there's no artwork.
- `#aaa`, `#3a3a3a`, `#595959`, `#2a2a2a`, `#242424`, `#262626`, `#333`, `#ddd`, `#a3a3a3`, `#d2d2d2`: one-off greys in `index.css`.

## Type

- **Family:** Inter Variable (`@fontsource-variable/inter`), falling back to Helvetica Neue, Segoe UI, Roboto, Arial.
- **Row titles:** `max(18px, 1.5625vw)`, weight 500 (`.nf-row-title`). The New & Popular page uses `max(16px, 1.4vw)`.
- **Hero title (no logo artwork):** `clamp(2.2rem, 4.4vw, 5.2rem)`, weight 900 (`.nf-hero-title`). Most titles show their logo image instead.
- **Hero details line:** `max(13px, 1.05vw)`, weight 600, items separated by 3px dots (`.nf-dot`).
- **Page headings (category pages):** `clamp(1.6rem, 2.6vw, 2.75rem)`, bold.
- **Nav:** 16px pills, 14px below 1280px.

## Space and shape

- **Side margin:** `--nf-gutter: 4%`. Header, rows and hero all line up on it.
- **Card gap:** `--nf-gap: 4px` each side.
- **Card corners:** `max(8px, 0.78vw)`. Pills and round buttons: `9999px`. Phone hero card: `14px`.
- **Row spacing:** `max(24px, 2.05vw)` under each row.

## Motion

- **Curves:** `--nf-ease` (Netflix's standard), `--nf-out` (quick start, soft finish), `--nf-slide` (row paging), `--sf-spring` / `--sf-spring-soft` (small controls).
- **Typical times:** 0.2s for hover colour, 0.3s for folds and fades, 0.72s for row paging, 0.9s for the hero's staggered fade-up (`.sf-rise`, 80ms apart).
- **Hero:** 10s per slide, the artwork slowly zooms out over 14s, and trailers start muted.
- **Reduced motion:** animations stay on even when the device asks for reduced motion. This was the owner's choice; only the episode bars and the pause screen respect the setting.

## Patterns

- **Rows** (`.nf-row`): title on the left, row controls on the right. When they don't fit on one line the controls move under the title. Arrows and page dots only appear for mouse users; touch users scroll the row natively.
- **Cards** (`.nf-card`): 16:9 artwork with the title logo, lift 3px on hover (mouse only), open a hover preview after a moment.
- **Hero** (`.nf-hero`): full-width billboard on desktop, a rounded card on phones. Dots bottom-right on desktop, centred under the buttons on phones. Swipe to change slide on phones.
- **Nav:** real links (`Link` from `utils/router`), pill highlight for the current page, items fold into More when space runs out.
- **Focus:** a 2px white outline on anything focused from the keyboard.
- **Tap targets:** at least 24×24px.
