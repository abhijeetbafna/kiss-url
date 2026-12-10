import React from 'react';
import { Download, BookOpen } from 'lucide-react';
import { exportLinksAsCSV, exportLinksAsJSON } from '../services/storageService';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ isAuthenticated, onOpenUserManual }) {
  return (
    <footer
      style={{
        maxWidth: '1060px',
        margin: '0 auto',
        borderTop: '1px solid var(--border-subtle)',
        padding: '1.5rem 1.25rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        fontSize: '0.8rem',
        color: 'var(--text-muted)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--text-primary)' }}>
        <img src="/caturl-mark.svg" width="24" height="24" alt="" />
        <strong>CatURL</strong>
        <span>© {CURRENT_YEAR}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <button onClick={exportLinksAsCSV} className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '0.3rem 0.55rem' }}>
          <Download size={12} /> Export CSV
        </button>
        <button onClick={exportLinksAsJSON} className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '0.3rem 0.55rem' }}>
          <Download size={12} /> Export JSON
        </button>
        <button onClick={onOpenUserManual} className="btn btn-ghost" style={{ fontSize: '0.75rem', padding: '0.3rem 0.55rem' }}>
          <BookOpen size={12} /> User guide
        </button>
        <span>{isAuthenticated ? 'Account workspace' : 'Saved in this browser'}</span>
      </div>
    </footer>
  );
}
