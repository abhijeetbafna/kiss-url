import React from 'react';
import { ArrowRight, ChartNoAxesCombined, Link2, MousePointer2, ShieldCheck } from 'lucide-react';
import LandingHero from './LandingHero';
import { getDashboardMetrics } from '../services/dashboardMetrics';

function LandingStat({ label, value, icon: Icon }) {
  return (
    <article className="landing-stat">
      <div className="landing-stat-icon"><Icon size={16} aria-hidden="true" /></div>
      <div className="landing-stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

export default function LandingPage({ links, onLinkCreated }) {
  const metrics = getDashboardMetrics(links);

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <a href="/" className="landing-brand" aria-label="CatURL home">
            <img src="/caturl-mark.svg?v=2" width="36" height="36" alt="" />
            <span>CatURL</span>
          </a>

          <nav className="landing-nav-links" aria-label="Main navigation">
            <a href="#features">Features</a>
            <a href="#privacy">Privacy</a>
          </nav>

          <a href="/?view=workspace" className="landing-workspace-link">
            Open workspace <ArrowRight size={15} aria-hidden="true" />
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

        <section className="landing-stats-section" aria-label="Current local workspace activity">
          <div className="landing-section-heading">
            <span>YOUR WORKSPACE, AT A GLANCE</span>
            <p>Counts reflect data saved in this browser only.</p>
          </div>
          <div className="landing-stats-grid">
            <LandingStat label="Short links" value={metrics.totalLinks.toLocaleString()} icon={Link2} />
            <LandingStat label="Local clicks" value={metrics.totalClicks.toLocaleString()} icon={MousePointer2} />
            <LandingStat label="Clicks today" value={metrics.todayClicks.toLocaleString()} icon={ChartNoAxesCombined} />
            <LandingStat label="Automatic sync" value="Off" icon={ShieldCheck} />
          </div>
        </section>

        <section className="landing-features-section" id="features">
          <div className="landing-section-heading">
            <span>MADE TO STAY SIMPLE</span>
            <h2>Useful tools. Clear boundaries.</h2>
          </div>
          <div className="landing-features-grid">
            <article className="landing-feature-card">
              <span className="landing-feature-number">01</span>
              <h3>Shorten in seconds</h3>
              <p>Create a short link and optional custom alias without making an account.</p>
            </article>
            <article className="landing-feature-card">
              <span className="landing-feature-number">02</span>
              <h3>Review local activity</h3>
              <p>See click totals recorded by this browser. No cross-device or public analytics are implied.</p>
            </article>
            <article className="landing-feature-card">
              <span className="landing-feature-number">03</span>
              <h3>Keep a portable backup</h3>
              <p>Use an encrypted backup to move a snapshot manually when you need it.</p>
            </article>
          </div>
        </section>

        <section className="landing-workspace-cta">
          <div>
            <span>READY WHEN YOU ARE</span>
            <h2>Continue in your workspace.</h2>
            <p>Manage saved links, review local analytics, or create a backup.</p>
          </div>
          <a href="/?view=workspace" className="landing-workspace-link">
            Open workspace <ArrowRight size={15} aria-hidden="true" />
          </a>
        </section>
      </main>

      <footer className="landing-footer">
        <a href="/" className="landing-footer-brand">CatURL</a>
        <span>Private by default · Browser-local only</span>
      </footer>
    </div>
  );
}
