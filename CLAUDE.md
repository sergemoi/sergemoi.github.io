# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a static marketing website for "Bdgt" - a privacy-focused monthly budget tracking iOS app. The website showcases the app's features and provides download links to the App Store.

## Architecture

- **Static HTML/CSS Website**: Simple, lightweight static site with no build process required
- **File Structure**:
  - `index.html` - Main landing page with app showcase
  - `site.css` / `site.js` - The single shared stylesheet and behaviour for every page (mobile-first; header/footer markup is static HTML copied into each page - no JS-injected footer)
  - `privacy-policy.html` - Privacy policy page (required for App Store)
  - `support.html` / `whatsnew.html` - Support (contact + FAQ accordions) and releases (rendered by `releases.js` from `releases.json`)
  - `images/` - App assets including logo, screenshots, and App Store badge
  - `test page/` - Development/testing versions of the pages

## Development

### Local Development
- Open `index.html` directly in a web browser to view the site
- No build process, bundler, or development server required
- For live development, use any simple HTTP server:
  ```bash
  python -m http.server 8000
  # or
  npx serve .
  ```

### Styling Approach
- All styles live in `site.css` (tokens → base → components → rendered app UI); a few inline `style="…"` attributes remain inside the phone scenes only
- Uses Apple's system font (San Francisco) on Apple devices; other devices get self-hosted Inter from `fonts/` (SIL OFL), a close match. SF Pro itself can't be hosted on the web under Apple's licence
- Mobile-first responsive design: base CSS is the phone layout (stacked hero/tour, card pricing, sticky bottom download bar); `min-width` queries at 640px/900px/1200px enhance for tablet/desktop (two-column hero, 3-up tour/features, side-by-side plans)
- Dark mode via `light-dark()` tokens on every page; `:focus-visible` rings and `prefers-reduced-motion` support are part of the base stylesheet

### Key Components
- **Hero Section**: Tagline, App Store button and a live HTML rendering of the app's month view. With JS, the balance is random per visit (500-10,000; income = balance + actual expenses) and counts up once, on first view; the static HTML numbers are only the no-JS fallback.
- **App UI scenes**: The app's screens are rendered in HTML/CSS (not screenshots), sized in `cqw` units inside `.phone`. Swipe, add-expense and reorder scenes loop only while visible. Update them by hand when the app's design changes.
- **Features and pricing**: Plain grouped-list rows in the app's own style (no invented icons); Free vs Pro as two pricing cards (Pro highlighted with a Recommended badge), no download buttons inside the cards. On mobile they are a switchable segmented control (`#planGrid[data-plan]`, Free/Pro, Pro default) showing one card at a time; both show side by side at >=900px. No-JS fallback shows both stacked
- **Sticky download bar**: Fixed bottom bar on `index.html` that appears after the hero CTA scrolls away and hides over the final CTA/footer (safe-area aware)
- **Download Section**: Call-to-action with App Store link
- **Copy rule**: Avoid "free to start" style phrasing; "Free" appears only as the pricing card label; elsewhere describe the base app as fitting small households and Pro as a one-time purchase for bigger budgets
- **Privacy-First Messaging**: Emphasizes local data storage and no cloud sync

## Content Guidelines

### Brand Voice
- Clean, minimal, privacy-focused
- Apple ecosystem aesthetic
- Emphasizes simplicity and local data storage

### Image Requirements
- App screenshots should be iPhone-sized (280x560px desktop, 240x480px mobile)
- Logo should be 1024x1024px with 26% border-radius
- All images optimized for web delivery

### Privacy Policy
- Required for App Store submission
- Emphasizes no data collection, local storage only
- Must be kept up-to-date with app functionality

## Deployment
- Static site - can be deployed to any web server or CDN
- No special server requirements
- Ensure all image paths are relative and working
- Test responsive design across devices before deployment