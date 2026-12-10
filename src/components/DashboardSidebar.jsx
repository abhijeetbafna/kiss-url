import React from 'react';
import {
  Activity,
  Archive,
  ChartNoAxesCombined,
  ChevronRight,
  CircleHelp,
  FileStack,
  Link2,
  Plus,
  QrCode,
  Settings2,
  ShieldCheck,
  X
} from 'lucide-react';
import WorkspaceSwitcher from './WorkspaceSwitcher';

const scrollTo = (id) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
};

function SidebarAction({ icon: Icon, children, onClick, active = false }) {
  return (
    <button
      type="button"
      className={`sidebar-action${active ? ' is-active' : ''}`}
      onClick={onClick}
    >
      <Icon size={16} aria-hidden="true" />
      <span>{children}</span>
      {active && <span className="sidebar-active-mark" aria-hidden="true" />}
    </button>
  );
}

export default function DashboardSidebar({
  isOpen,
  onClose,
  onOpenCreateModal,
  onOpenAnalytics,
  onOpenBioStudio,
  onOpenBulkModal,
  onOpenSafetyModal,
  onOpenErrorBrandingModal,
  onOpenBackupModal,
  onOpenUserManual,
  onWorkspaceChanged
}) {
  const closeAnd = (action) => () => {
    onClose();
    action?.();
  };

  return (
    <>
      {isOpen && <button className="sidebar-scrim" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`dashboard-sidebar${isOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand-row">
          <a href="/" className="sidebar-brand" onClick={(event) => {
            event.preventDefault();
            onClose();
            scrollTo('dashboard-overview');
          }}>
            <img src="/caturl-mark.svg" width="36" height="36" alt="" />
            <span>CatURL</span>
          </a>
          <button type="button" className="sidebar-close" onClick={onClose} aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-workspace">
          <span className="sidebar-eyebrow">WORKSPACE</span>
          <WorkspaceSwitcher onWorkspaceChanged={onWorkspaceChanged} onOpenSettings={onOpenErrorBrandingModal} />
        </div>

        <button type="button" className="sidebar-create" onClick={closeAnd(onOpenCreateModal)}>
          <Plus size={16} />
          <span>Create short link</span>
          <span className="sidebar-create-shortcut">NEW</span>
        </button>

        <nav className="sidebar-nav">
          <span className="sidebar-eyebrow">WORKSPACE</span>
          <SidebarAction icon={Activity} active onClick={closeAnd(() => scrollTo('dashboard-overview'))}>Overview</SidebarAction>
          <SidebarAction icon={Link2} onClick={closeAnd(() => scrollTo('hub-section'))}>My links</SidebarAction>
          <SidebarAction icon={ChartNoAxesCombined} onClick={closeAnd(onOpenAnalytics)}>Analytics</SidebarAction>

          <span className="sidebar-eyebrow sidebar-group-label">TOOLS</span>
          <SidebarAction icon={QrCode} onClick={closeAnd(() => scrollTo('hub-section'))}>QR codes</SidebarAction>
          <SidebarAction icon={FileStack} onClick={closeAnd(onOpenBulkModal)}>Bulk create</SidebarAction>
          <SidebarAction icon={Archive} onClick={closeAnd(onOpenBioStudio)}>Bio pages</SidebarAction>
          <SidebarAction icon={ShieldCheck} onClick={closeAnd(onOpenSafetyModal)}>Link checks</SidebarAction>
          <SidebarAction icon={Settings2} onClick={closeAnd(onOpenErrorBrandingModal)}>404 page settings</SidebarAction>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help-links">
            <button type="button" onClick={closeAnd(onOpenUserManual)}>
              <CircleHelp size={15} /> Help &amp; guide <ChevronRight size={13} />
            </button>
            <button type="button" onClick={closeAnd(onOpenBackupModal)}>
              <ShieldCheck size={15} /> Encrypted backup <ChevronRight size={13} />
            </button>
          </div>
          <div className="sidebar-local-note">
            <span className="local-indicator" />
            <div>
              <strong>LOCAL MODE</strong>
              <span>Data stays in this browser</span>
            </div>
          </div>
          <div className="sidebar-version">CATURL · PRIVATE BY DEFAULT</div>
        </div>
      </aside>
    </>
  );
}
