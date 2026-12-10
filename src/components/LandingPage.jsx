import React, { useState } from 'react';
import { ArrowRight, Menu, ShieldCheck, X } from 'lucide-react';
import LandingHero from './LandingHero';

const CURRENT_YEAR = new Date().getFullYear();

export default function LandingPage({ onLinkCreated }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <a href="/" className="landing-brand" aria-label="CatURL home">
            <img src="/caturl-mark.svg?v=5" width="36" height="36" alt="" />
            <span>CatURL</span>
          </a>

          <nav className={`landing-nav-links${isMobileMenuOpen ? ' is-open' : ''}`} id="landing-navigation" aria-label="Main navigation">
            <a href="#hero-section" onClick={closeMobileMenu}>Create links</a>
            <a href="#features" onClick={closeMobileMenu}>Features</a>
            <a href="#privacy" onClick={closeMobileMenu}>Privacy</a>
          </nav>

          <button
            type="button"
            className="landing-mobile-menu-toggle"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="landing-navigation"
            onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
          >
            {isMobileMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>

          <a href="/?view=workspace" className="landing-workspace-link">
            Dashboard <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>
      </header>

      <main>
        <section className="landing-hero-section">
          <div className="landing-hero-orbit landing-hero-orbit-one" aria-hidden="true" />
          <div className="landing-hero-orbit landing-hero-orbit-two" aria-hidden="true" />
          <LandingHero
            onLinkCreated={onLinkCreated}
            heading={<>Create your <span className="mintlify-accent-text">short link</span>.</>}
            description="A simple way to shorten and organize links, with your workspace kept in this browser."
            autoFocus={false}
            showQuickActions={false}
          />
          <p className="landing-local-disclaimer" id="privacy">
            <ShieldCheck size={14} aria-hidden="true" />
            Links and click activity stay on this device. They do not sync or resolve on other devices.
          </p>
        </section>

        <section className="landing-features-section" id="features">
          <div className="landing-section-heading">
            <span>LINK TOOLS, WITHOUT THE NOISE</span>
            <h2>Useful tools. Clear boundaries.</h2>
          </div>
          <div className="landing-features-grid">
            <article className="landing-feature-card" id="feature-short-links">
              <span className="landing-feature-number">01</span>
              <h3>Shorten in seconds</h3>
              <p>Create a short link, choose a custom alias, and generate a QR code from your workspace.</p>
            </article>
            <article className="landing-feature-card" id="feature-analytics">
              <span className="landing-feature-number">02</span>
              <h3>Review link activity</h3>
              <p>Explore click details and link performance saved locally in this browser.</p>
            </article>
            <article className="landing-feature-card" id="feature-backup">
              <span className="landing-feature-number">03</span>
              <h3>Keep a portable backup</h3>
              <p>Export an encrypted snapshot and restore it manually when you need to move devices.</p>
            </article>
          </div>
        </section>

        <section className="landing-workspace-cta">
          <div>
            <span>YOUR LINKS, IN ONE PLACE</span>
            <h2>Open your CatURL dashboard.</h2>
            <p>Create links, explore local activity, and manage your browser-stored workspace.</p>
          </div>
          <a href="/?view=workspace" className="landing-workspace-link">
            Open dashboard <ArrowRight size={15} aria-hidden="true" />
          </a>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <section className="landing-footer-brand-column">
            <a href="/" className="landing-footer-brand" aria-label="CatURL home">
              <img src="/caturl-mark.svg?v=5" width="32" height="32" alt="" />
              <span>CatURL</span>
            </a>
            <p>Short links and useful tools, kept in your browser.</p>
            <a className="landing-footer-contact" href="/?view=workspace">Open your dashboard <ArrowRight size={14} aria-hidden="true" /></a>
          </section>

          <section className="landing-footer-column">
            <h2>Product</h2>
            <a href="#hero-section">Create a short link</a>
            <a href="#features">Explore features</a>
            <a href="/?view=workspace">Manage links</a>
          </section>

          <section className="landing-footer-column">
            <h2>Workspace tools</h2>
            <a href="/?view=workspace#hub-section">QR codes</a>
            <a href="/?view=workspace#dashboard-overview">Link analytics</a>
            <a href="/?view=workspace">Backup &amp; restore</a>
          </section>

          <section className="landing-footer-column landing-footer-privacy">
            <h2>Privacy</h2>
            <a href="#privacy">Browser-local storage</a>
            <p>Links and activity do not sync automatically or follow you to another device.</p>
          </section>

          <div className="landing-footer-bottom">
            <span>© {CURRENT_YEAR} CatURL</span>
            <span>Private by default · Browser-local only</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
