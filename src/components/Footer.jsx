import React from 'react';
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Download,
  Layers,
  Link2,
  ShieldCheck,
  Target,
  UserRound
} from 'lucide-react';
import { exportLinksAsCSV, exportLinksAsJSON } from '../services/storageService';

const CURRENT_YEAR = new Date().getFullYear();

const FooterLink = ({ icon: Icon, children, onClick }) => (
  <button type="button" className="footer-link" onClick={onClick}>
    <Icon size={14} aria-hidden="true" />
    <span>{children}</span>
    <ArrowUpRight size={12} aria-hidden="true" />
  </button>
);

export default function Footer({
  onOpenUserManual,
  onOpenCreateModal,
  onOpenBulkModal,
  onOpenWorkspaceAnalytics,
  onOpenBioStudio,
  onOpenPixelModal,
  onOpenBackupModal
}) {
  return (
    <footer className="site-footer">
      <div className="footer-guide">
        <div className="footer-guide-copy">
          <div className="footer-guide-icon"><BookOpen size={19} /></div>
          <div>
            <h2>Need a hand getting started?</h2>
            <p>Browse the guide for link setup, QR codes, and local analytics.</p>
          </div>
        </div>
        <button type="button" onClick={onOpenUserManual} className="btn btn-primary">
          Open the guide <ArrowUpRight size={14} />
        </button>
      </div>

      <div className="footer-columns">
        <section className="footer-brand">
          <a href="/" className="footer-wordmark" aria-label="CatURL home">
            <img src="/caturl-mark.svg?v=4" width="30" height="30" alt="" />
            <span>CatURL</span>
          </a>
          <p>Simple links, organized in one place.</p>
          <div className="footer-exports">
            <button type="button" onClick={exportLinksAsCSV} className="btn btn-secondary">
              <Download size={13} /> Export CSV
            </button>
            <button type="button" onClick={exportLinksAsJSON} className="btn btn-secondary">
              <Download size={13} /> Export JSON
            </button>
          </div>
          <p className="footer-export-note">CSV and JSON exports are not encrypted.</p>
        </section>

        <section>
          <h3>Links</h3>
          <FooterLink icon={Link2} onClick={onOpenCreateModal}>Create a link</FooterLink>
          <FooterLink icon={Layers} onClick={onOpenBulkModal}>Create links in bulk</FooterLink>
          <FooterLink icon={BarChart3} onClick={onOpenWorkspaceAnalytics}>Click analytics</FooterLink>
        </section>

        <section>
          <h3>Local tools</h3>
          <FooterLink icon={UserRound} onClick={onOpenBioStudio}>Bio pages</FooterLink>
          <FooterLink icon={Target} onClick={onOpenPixelModal}>Tracking ID settings</FooterLink>
          <FooterLink icon={ShieldCheck} onClick={onOpenBackupModal}>Encrypted backup &amp; restore</FooterLink>
        </section>

        <section className="footer-storage">
          <h3>Where your data lives</h3>
          <p>Links and click activity stay in this browser and are not synced automatically. Use an encrypted backup to move a snapshot manually.</p>
        </section>
      </div>

      <div className="footer-bottom">
        <span>© {CURRENT_YEAR} CatURL</span>
        <span>Browser-local only</span>
      </div>
    </footer>
  );
}
