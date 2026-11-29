import React from 'react';

interface FooterProps {
  onThemeSelect: () => void;
  onExport: () => void;
  onNavigate: (view: 'home' | 'tv-shows' | 'movies' | 'my-list') => void;
}

const REPO = 'https://github.com/AdityaAndra/StreamFast';

/** "Report a problem" / "Request a feature" open GitHub's matching form, with the page you were on
 *  (and, for problems, your browser) already filled in. */
const issueUrl = (kind: 'bug' | 'idea') => {
  const q = new URLSearchParams(
    kind === 'bug'
      ? { template: 'bug_report.yml', title: '[Bug]: ', page: window.location.href, browser: navigator.userAgent }
      : { template: 'feature_request.yml', title: '[Idea]: ', page: window.location.href }
  );
  return `${REPO}/issues/new?${q.toString()}`;
};

const IdeaIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18h6M10 21.5h4" />
    <path d="M12 2.5a6.5 6.5 0 0 0-3.9 11.7c.6.45.9 1.1.9 1.8v.5h6v-.5c0-.7.3-1.35.9-1.8A6.5 6.5 0 0 0 12 2.5Z" />
  </svg>
);

const GitHubIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
    <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);

const BugIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 6.5V5a4 4 0 0 1 8 0v1.5" />
    <rect x="6" y="6.5" width="12" height="13" rx="6" />
    <path d="M12 10v9.5M3 13h3M18 13h3M4 8l2.4 1.6M20 8l-2.4 1.6M4 19l2.4-1.6M20 19l-2.4-1.6" />
  </svg>
);

const FooterLink: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <li>
    <button type="button" onClick={onClick} className="text-left transition-colors hover:text-white hover:underline">
      {children}
    </button>
  </li>
);

const ExtLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <li>
    <a href={href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white hover:underline">
      {children}
    </a>
  </li>
);

const Footer: React.FC<FooterProps> = ({ onThemeSelect, onExport, onNavigate }) => (
  // Per explicit request: don't use the site's full 4% gutter-to-gutter width here — keep a centered 70%
  // column with 15% empty margin on each side instead (w-[70%] mx-auto, independent of --nf-gutter).
  <footer className="pb-10 pt-16 text-[13px] text-[#808080]">
    <div className="mx-auto w-[70%]">
    {/* Open source + bug reports. Buttons use the dedicated .nf-footer-btn style (small, quiet) -- NOT .nf-btn,
        which is the big hero CTA class (Play/More Info). A stale CDN read of this file earlier in the session
        re-introduced .nf-btn here by accident across several pushes; this is the corrected, verified state. */}
    <div className="mb-9 flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-[15px] font-semibold text-white">Found a problem or have an idea?</p>
        <p className="mt-1 leading-relaxed">StreamFast is open source. Report a problem or request a new feature on GitHub: the page you're on is added for you.</p>
      </div>
      <div className="flex flex-shrink-0 flex-wrap gap-2.5">
        <a
          href={REPO}
          target="_blank"
          rel="noopener noreferrer"
          className="nf-footer-btn"
          aria-label="StreamFast on GitHub (opens in a new tab)"
        >
          <GitHubIcon />
          GitHub
        </a>
        <a
          href={REPO + '/issues/new?template=feature_request.yml'}
          onClick={(e) => {
            e.currentTarget.href = issueUrl('idea');
          }}
          target="_blank"
          rel="noopener noreferrer"
          className="nf-footer-btn"
          aria-label="Request a new feature on GitHub (opens in a new tab)"
        >
          <IdeaIcon />
          Request a feature
        </a>
        <a
          href={REPO + '/issues/new?template=bug_report.yml'}
          onClick={(e) => {
            // Fill in the page and browser at click time (the href is the no-script fallback).
            e.currentTarget.href = issueUrl('bug');
          }}
          target="_blank"
          rel="noopener noreferrer"
          className="nf-footer-btn is-primary"
          aria-label="Report a problem on GitHub (opens in a new tab)"
        >
          <BugIcon />
          Report a problem
        </a>
      </div>
    </div>

    {/* Both blocks now actually span the row (links block kept its intrinsic width before, leaving the whole
        middle unused because the text block next to it was artificially capped at max-w-md and pushed flush
        right) -- the text block now grows to fill the remaining space (flex-1) so it reaches into that middle
        gap, with its own text centered *within that space* (not flush right), while its right edge still lands
        at the same footer gutter as before -- nothing moved, the empty space between them is just gone. */}
    <div className="mb-8 flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
      <ul className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
        <FooterLink onClick={() => onNavigate('home')}>Home</FooterLink>
        <FooterLink onClick={() => onNavigate('tv-shows')}>TV Shows</FooterLink>
        <FooterLink onClick={() => onNavigate('movies')}>Movies</FooterLink>
        <FooterLink onClick={() => onNavigate('my-list')}>My Content</FooterLink>
        <FooterLink onClick={onThemeSelect}>Player theme</FooterLink>
        <FooterLink onClick={onExport}>Export history</FooterLink>
        <ExtLink href={REPO}>Source code</ExtLink>
        <ExtLink href={REPO + '/issues'}>Known issues</ExtLink>
        <ExtLink href="https://www.themoviedb.org/">Data by TMDB</ExtLink>
      </ul>
      <p className="flex-1 text-[11px] leading-relaxed sm:text-center [text-wrap:balance]">
        This product uses the TMDB API but is not endorsed or certified by TMDB. IMDb ratings: information courtesy of IMDb (imdb.com), used with permission. Streams are provided by VidFast and other multiple sources.
      </p>
    </div>
    <p className="flex flex-wrap items-center justify-center gap-x-2 text-center text-[11px]">
      <span>© {new Date().getFullYear()} StreamFast</span>
      <span aria-hidden="true">·</span>
      <a href={REPO} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-white hover:underline">
        <GitHubIcon className="h-3 w-3" />
        AdityaAndra/StreamFast
      </a>
    </p>
    </div>
  </footer>
);

export default Footer;
