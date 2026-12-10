import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Download, Lock, Upload, X } from 'lucide-react';
import {
  createEncryptedBackup,
  decryptEncryptedBackup,
  restoreLocalBackup
} from '../services/backupService';

const MIN_PASSPHRASE_LENGTH = 12;
const MAX_BACKUP_SIZE = 20 * 1024 * 1024;

export default function BackupModal({ isOpen, onClose, onRestoreComplete }) {
  const [passphrase, setPassphrase] = useState('');
  const [backupFile, setBackupFile] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const closeModal = useCallback(() => {
    if (isBusy) return;
    setPassphrase('');
    setBackupFile(null);
    setError('');
    setStatus('');
    onClose();
  }, [isBusy, onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeModal]);

  if (!isOpen) return null;

  const handleExport = async () => {
    setIsBusy(true);
    setError('');
    setStatus('');
    try {
      const encryptedBackup = await createEncryptedBackup(passphrase);
      const blob = new Blob([encryptedBackup], { type: 'application/json' });
      const downloadUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = downloadUrl;
      anchor.download = `caturl-encrypted-backup-${new Date().toISOString().slice(0, 10)}.caturl`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
      setStatus('Encrypted backup downloaded. Keep your passphrase safe; CatURL cannot recover it.');
    } catch (backupError) {
      setError(backupError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleImport = async () => {
    if (!backupFile) {
      setError('Choose a CatURL backup file first.');
      return;
    }
    if (backupFile.size > MAX_BACKUP_SIZE) {
      setError('This backup is larger than the 20 MB import limit.');
      return;
    }

    setIsBusy(true);
    setError('');
    setStatus('');
    try {
      const serializedBackup = await backupFile.text();
      const snapshot = await decryptEncryptedBackup(serializedBackup, passphrase);
      const confirmed = window.confirm(
        'Restore this backup and replace the CatURL data currently saved in this browser?'
      );
      if (!confirmed) return;

      restoreLocalBackup(snapshot);
      onRestoreComplete();
      setBackupFile(null);
      setPassphrase('');
      setStatus('Backup restored in this browser.');
    } catch (backupError) {
      setError(backupError.message);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={closeModal}>
      <section
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="backup-modal-title"
        style={{ maxWidth: '560px', width: '100%' }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 id="backup-modal-title" style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)' }}>
              Encrypted backup &amp; restore
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
              Move a snapshot of links and click history between browsers without a cloud account.
            </p>
          </div>
          <button type="button" onClick={closeModal} className="btn-icon" aria-label="Close backup dialog" disabled={isBusy}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ padding: '0.8rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: '1.5' }}>
            Backup encryption happens in this browser. You download and transfer the file yourself. This is a manual snapshot, not live sync, and it cannot collect other visitors&apos; clicks.
          </div>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', color: 'var(--text-primary)', fontSize: '0.82rem', fontWeight: '600' }}>
            Backup passphrase
            <input
              type="password"
              className="input"
              value={passphrase}
              onChange={(event) => setPassphrase(event.target.value)}
              minLength={MIN_PASSPHRASE_LENGTH}
              autoComplete="new-password"
              placeholder="Use at least 12 characters"
            />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '400' }}>
              Use the same passphrase to restore. Keep it separate from the backup file; it cannot be recovered.
            </span>
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.75rem' }}>
            <section style={{ padding: '0.85rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)' }}>
              <h3 style={{ margin: '0 0 0.35rem', color: 'var(--text-primary)', fontSize: '0.85rem' }}>Create backup</h3>
              <p style={{ margin: '0 0 0.75rem', color: 'var(--text-muted)', fontSize: '0.75rem', lineHeight: '1.45' }}>
                Links, workspaces, click history, bio pages, and settings are encrypted into one file.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                disabled={isBusy || passphrase.length < MIN_PASSPHRASE_LENGTH}
                onClick={handleExport}
              >
                <Lock size={14} /> <Download size={14} /> Download backup
              </button>
            </section>

            <section style={{ padding: '0.85rem', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)' }}>
              <h3 style={{ margin: '0 0 0.35rem', color: 'var(--text-primary)', fontSize: '0.85rem' }}>Restore backup</h3>
              <p style={{ margin: '0 0 0.65rem', color: 'var(--text-muted)', fontSize: '0.75rem', lineHeight: '1.45' }}>
                Import replaces the current local data. Export it first if you want to keep a copy.
              </p>
              <label className="btn btn-secondary" style={{ display: 'inline-flex', cursor: 'pointer', marginBottom: '0.65rem' }}>
                <Upload size={14} /> Choose backup file
                <input
                  type="file"
                  accept=".caturl,application/json"
                  onChange={(event) => {
                    setBackupFile(event.target.files?.[0] || null);
                    setError('');
                    setStatus('');
                  }}
                  style={{ display: 'none' }}
                />
              </label>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.72rem', margin: '0 0 0.65rem', overflowWrap: 'anywhere' }}>
                {backupFile?.name || 'No file selected'}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                disabled={isBusy || !backupFile || passphrase.length < MIN_PASSPHRASE_LENGTH}
                onClick={handleImport}
              >
                Restore on this device
              </button>
            </section>
          </div>

          {error && (
            <p role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--error-text)', fontSize: '0.8rem', margin: 0 }}>
              <AlertCircle size={14} /> {error}
            </p>
          )}
          {status && (
            <p role="status" style={{ color: 'var(--success-text)', fontSize: '0.8rem', margin: 0 }}>
              {status}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
