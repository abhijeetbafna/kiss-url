import React, { useState, useEffect } from 'react';
import { X, Globe, Plus, Trash2, AlertCircle } from 'lucide-react';
import { getStoredDomains, saveDomains, addDomain, deleteDomain, getActiveWorkspaceId } from '../services/storageService';
import { apiGetWorkspaceDomains, getAuthToken } from '../services/api';

export default function CustomDomainModal({ isOpen, onClose }) {
  const [domains, setDomains] = useState([]);
  const [domainInput, setDomainInput] = useState('');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    let cancelled = false;
    const loadDomains = async () => {
      try {
        const stored = getAuthToken()
          ? await apiGetWorkspaceDomains(getActiveWorkspaceId())
          : getStoredDomains();
        if (!cancelled) {
          setDomains(stored);
          if (getAuthToken()) saveDomains(stored);
        }
      } catch (error) {
        if (!cancelled) setNotice({ message: error.message, error: true });
      }
    };
    loadDomains();
    return () => { cancelled = true; };
  }, [isOpen]);

  if (!isOpen) return null;
  const domainTarget = import.meta.env.VITE_CUSTOM_DOMAIN_TARGET || domains.find((domain) => domain.targetHost)?.targetHost;

  const handleAddDomain = async (e) => {
    e.preventDefault();
    if (!domainInput.trim() || !domainTarget) return;

    try {
      const added = await addDomain(domainInput);
      setDomains(getStoredDomains());
      setDomainInput('');
      setNotice({ message: `Added ${added.domain}. DNS and SSL are not verified automatically.`, error: false });
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  };

  const handleDelete = async (id) => {
    try {
      const updated = await deleteDomain(id);
      setDomains(updated);
      setNotice(null);
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div 
        className="modal-panel" 
        style={{ maxWidth: '620px', width: '100%', position: 'relative' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              Custom Domains & CNAME
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Brand your short links with your own custom domain (e.g. go.yourcompany.com).
            </p>
          </div>
          <button onClick={onClose} className="btn-icon" aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="modal-body">
          {/* Add Domain Input */}
          <form onSubmit={handleAddDomain} style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '500', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
              Connect Custom Subdomain
            </label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                required
                disabled={!domainTarget}
                placeholder="e.g. link.yourbrand.com"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                className="input"
                style={{ fontSize: '0.85rem' }}
              />
              <button type="submit" className="btn btn-primary" style={{ flexShrink: 0 }} disabled={!domainTarget}>
                <Plus size={14} /> Add Domain
              </button>
            </div>
          </form>

          {!domainTarget && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-default)', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1.25rem' }}>
              <AlertCircle size={14} />
              <span>Custom domains are not configured for this deployment. Set CUSTOM_DOMAIN_TARGET and VITE_CUSTOM_DOMAIN_TARGET to enable them.</span>
            </div>
          )}

          {notice && (
            <div role={notice.error ? 'alert' : 'status'} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-default)', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1.25rem' }}>
              {notice.error && <AlertCircle size={14} />}
              <span>{notice.message}</span>
            </div>
          )}

          {/* DNS Configuration Instructions */}
          <div style={{ 
            backgroundColor: 'var(--bg-subtle)', 
            border: '1px solid var(--border-default)', 
            borderRadius: 'var(--radius-md)', 
            padding: '1rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Globe size={14} color="var(--text-muted)" /> DNS CNAME Record Instructions
            </div>
            <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              Point your subdomain to the deployment target below. DNS and SSL are not verified by CatURL.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr', gap: '0.5rem', backgroundColor: 'var(--bg-surface)', padding: '0.65rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', fontSize: '0.775rem', fontFamily: 'var(--font-mono)' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem', display: 'block' }}>Type</span>
                <strong>CNAME</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem', display: 'block' }}>Name / Host</span>
                <strong>link (or subdomain)</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem', display: 'block' }}>Target Value</span>
                <strong>{domainTarget || 'Not configured'}</strong>
              </div>
            </div>
          </div>

          {/* Connected Domains List */}
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.65rem' }}>
              Connected Domains ({domains.length})
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {domains.map((d) => (
                <div 
                  key={d.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.65rem 0.85rem',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <AlertCircle size={16} color="var(--text-muted)" />
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                        {d.domain}
                      </div>
                      <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                        Target: {d.targetHost || 'Not configured'} · Verification unavailable
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                    <span className="badge" style={{ fontSize: '0.7rem' }}>
                      {d.status === 'active' ? 'Unverified' : 'Pending'}
                    </span>
                    <button 
                      onClick={() => handleDelete(d.id)}
                      className="btn-icon" 
                      style={{ width: '26px', height: '26px', color: 'var(--error-text)' }}
                      title="Remove domain"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DNS verification is not available.</span>
          <button onClick={onClose} className="btn btn-primary" style={{ fontSize: '0.8rem' }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
