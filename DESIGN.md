# StreamFast design system

StreamFast is a Netflix-style site for browsing and watching movies and TV shows. The look follows Netflix on purpose: dark surfaces, one red accent, big artwork, rows of cards. This file records the tokens and patterns the code already uses, so new work matches them.

## Colour

Every colour is defined once, in `tailwind.colors.js`. In Tailwind classes use the token name (`bg-netflix-card`, `text-netflix-grey-400`, `bg-netflix-bg/50` for transparency). In `index.css` use `theme(colors.netflix-card)` or, with transparency, `theme(colors.netflix-bg / 50%)`. Code that needs a colour at runtime imports `tailwind.colors.js`. Don't type a hex or `rgba()` value anywhere else.

| Token | Value | Used for |
|---|---|---|
| `netflix-bg` | `#141414` | Page background, scrollbar track, the end of the hero fade, ambient fallback |
| `netflix-card` | `#181818` | Menus, dialogs, hover previews, the title window, small round buttons |
| `netflix-elevated` | `#232323` | Card placeholders while artwork loads, raised panels, the genres menu |
| `netflix-line` | `#404040` | Borders and dividers |
| `netflix-text` | `#e5e5e5` | Body text |
| `netflix-muted` | `#b3b3b3` | Secondary text, inactive filters |
| `netflix-gray` | `#808080` | Footer text and links (4.66:1 on `netflix-bg`, the lowest contrast allowed); grey buttons at an opacity |
| `netflix-red` | `#E50914` | The single accent: Top 10 badges, the CAM flag, watch-progress bars, switches that are on |
| `netflix-red-dark` | `#B20710` | Pressed state of red |
| `netflix-red-hover` | `#C11119` | Sign In button on hover |
| `netflix-red-light`, `netflix-red-deep` | `#FF4652`, `#8F050D` | The avatar's red gradient |
| `netflix-logo-white` | `#F5F5F1` | The logo's off-white wordmark |
| `netflix-green` | `#46d369` | Match / positive indicators |
| `netflix-link` | `#54b9c5` | "View all" next to row titles |
| `imdb` | `#f5c518` | The IMDb rating badge |
| `white`, `black` | | Text and buttons on artwork; shadows and scrims at an opacity |

### Greys

`netflix-grey-50` to `netflix-grey-980`, lightest first, fill the steps between the named surfaces (for example `400` `#8c8c8c` for placeholders and quiet labels, `600` `#4d4d4d` for progress tracks and switches that are off, `850` `#2b2b2b` for card gradients). Pick the nearest step rather than adding a new grey.

When the scale was made, five greys that were 1 or 2 steps apart were merged into their neighbour: `#bbb` → `200`, `#595959` → `550`, `#2a2a2a` → `850`, `#242424` → `netflix-elevated`, `#151515` → `950`. The difference can't be seen.

### Shadows

`shadow-menu` (menus and the notifications panel), `shadow-dropdown` (the genres menu) and `shadow-toast`. Shadows in `index.css` use black at an opacity.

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
- **Reduced motion:** animations stay on even when the device asks for reduced motion. This is the owner's choice; only the episode bars and the pause screen respect the setting.

## Patterns

- **Rows** (`.nf-row`): title on the left, row controls on the right. When they don't fit on one line the controls move under the title. Arrows and page dots only appear for mouse users; touch users scroll the row natively.
- **Cards** (`.nf-card`): 16:9 artwork with the title logo, lift 3px on hover (mouse only), open a hover preview after a moment.
- **Hero** (`.nf-hero`): full-width billboard on desktop, a rounded card on phones. Dots bottom-right on desktop (small bars 6px apart), centred under the buttons on phones with 24px tap spacing. Swipe to change slide on phones. On Movies and TV Shows the page title and Genres sit above the card (`.has-top`), which is made shorter so it ends where Home's does; only the card is the slideshow for screen readers.
- **Genres** (`GenresMenu`): a show/hide list of links, not an app menu. On phones it spans the page width under the title row.
- **Nav:** real links (`Link` from `utils/router`) in the header (logo included) and footer, pill highlight for the current page, items fold into More when space runs out.
- **Focus:** a 2px white outline on anything focused from the keyboard.
- **Tap targets:** at least 24×24px everywhere except the PC slideshow dots, which keep their original small size (owner's choice). On touch screens small links and chips get a 44px tap area with `.sf-tap` (rows of them use `.sf-tap-rows`), without changing how they look.
- **Page address:** each page sets its own canonical and `og:url` (App.tsx); `index.html` only has the home page's.
