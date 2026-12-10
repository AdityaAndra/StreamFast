import React from 'react';
import { Link } from '../utils/router';

interface FooterProps {
  onThemeSelect: () => void;
  onExport: () => void;
}

const REPO = 'https://github.com/AdityaAndra/StreamFast';
// Permanent invite (never expires, no use limit) to the StreamFast Discord server, for people without a GitHub account.
const DISCORD = 'https://discord.gg/ZRVPz8238F';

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

const DiscordIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
    <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
  </svg>
);

const BugIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 6.5V5a4 4 0 0 1 8 0v1.5" />
    <rect x="6" y="6.5" width="12" height="13" rx="6" />
    <path d="M12 10v9.5M3 13h3M18 13h3M4 8l2.4 1.6M20 8l-2.4 1.6M4 19l2.4-1.6M20 19l-2.4-1.6" />
  </svg>
);

const FooterButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <li>
    <button type="button" onClick={onClick} className="sf-tap text-left transition-colors hover:text-white hover:underline">
      {children}
    </button>
  </li>
);

/** A page of the site: a real link, like the header's. */
const PageLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <li>
    <Link to={to} className="sf-tap transition-colors hover:text-white hover:underline">
      {children}
    </Link>
  </li>
);

const ExtLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <li>
    <a href={href} target="_blank" rel="noopener noreferrer" className="sf-tap transition-colors hover:text-white hover:underline">
      {children}
    </a>
  </li>
);

const Footer: React.FC<FooterProps> = ({ onThemeSelect, onExport }) => (
  // Per explicit request: don't use the site's full 4% gutter-to-gutter width here — keep a centered 70%
  // column with 15% empty margin on each side instead (w-[70%] mx-auto, independent of --nf-gutter).
  <footer className="pb-10 pt-16 text-[13px] text-netflix-gray">
    <div className="mx-auto w-[70%]">
    {/* Open source + bug reports. Buttons use the dedicated .nf-footer-btn style (small, quiet) -- NOT .nf-btn,
        which is the big hero CTA class (Play/More Info). A stale CDN read of this file earlier in the session
        re-introduced .nf-btn here by accident across several pushes; this is the corrected, verified state. */}
    <div className="mb-9 flex flex-col items-center gap-4 rounded-xl border border-white/[0.08] bg-white/[0.03] p-5 text-center">
      <div className="max-w-xl">
        <p className="text-[15px] font-semibold text-white">Found a problem or have an idea?</p>
        <p className="mt-1 leading-relaxed">StreamFast is open source. Report a problem or request a new feature on GitHub: the page you're on is added for you. No GitHub account? Join our Discord.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2.5">
        <a
          href={DISCORD}
          target="_blank"
          rel="noopener noreferrer"
          className="nf-footer-btn"
          aria-label="Join the StreamFast Discord (opens in a new tab)"
        >
          <DiscordIcon />
          Discord
        </a>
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

    {/* Everything in the footer now reads as one centered column (explicit request): links collapse
        into a single dot-separated line instead of a two-column grid, and both the links and the
        legal text are capped narrower and centered as one block, instead of spanning the row's
        full width with the two pushed toward opposite edges. */}
    <div className="mb-8 flex flex-col items-center gap-4 text-center">
      <ul className="sf-tap-rows flex max-w-xl flex-wrap items-center justify-center gap-y-2 [&>li:not(:last-child)]:after:mx-2.5 [&>li:not(:last-child)]:after:text-white/25 [&>li:not(:last-child)]:after:content-['\00b7']">
        <PageLink to="/">Home</PageLink>
        <PageLink to="/tv">TV Shows</PageLink>
        <PageLink to="/movies">Movies</PageLink>
        <PageLink to="/my-content">My Content</PageLink>
        <FooterButton onClick={onThemeSelect}>Player theme</FooterButton>
        <FooterButton onClick={onExport}>Export history</FooterButton>
        <ExtLink href={REPO}>Source code</ExtLink>
        <ExtLink href={REPO + '/issues'}>Known issues</ExtLink>
        <ExtLink href={DISCORD}>Discord</ExtLink>
        <ExtLink href="https://www.themoviedb.org/">Data by TMDB</ExtLink>
      </ul>
      <p className="max-w-[27.5rem] text-center text-[11px] leading-relaxed [text-wrap:balance]">
        This product uses the TMDB API but is not endorsed or certified by TMDB. IMDb ratings: information courtesy of IMDb (imdb.com), used with permission. Streams are provided by VidFast and other multiple sources.
      </p>
    </div>
    <p className="flex flex-wrap items-center justify-center gap-x-2 text-center text-[11px]">
      <span>© {new Date().getFullYear()} StreamFast</span>
      <span aria-hidden="true">·</span>
      <a href={REPO} target="_blank" rel="noopener noreferrer" className="sf-tap inline-flex items-center gap-1 hover:text-white hover:underline">
        <GitHubIcon className="h-3 w-3" />
        AdityaAndra/StreamFast
      </a>
    </p>
    </div>
  </footer>
);

export default Footer;
