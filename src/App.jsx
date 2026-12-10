import React, { useState, useEffect } from 'react';
import LandingHero from './components/LandingHero';
import LandingPage from './components/LandingPage';
import LinkList from './components/LinkList';
import Footer from './components/Footer';
import DashboardSidebar from './components/DashboardSidebar';
import DashboardOverview from './components/DashboardOverview';
import { Menu, Moon, Plus, Sun } from 'lucide-react';
import RedirectHandler from './components/RedirectHandler';

import LinkCreatorModal from './components/LinkCreatorModal';
import QRCodeModal from './components/QRCodeModal';
import AnalyticsModal from './components/AnalyticsModal';
import SimulatorModal from './components/SimulatorModal';
import BioPageRenderer from './components/BioPageRenderer';
import BioPageStudioModal from './components/BioPageStudioModal';
import SafetyAuditModal from './components/SafetyAuditModal';
import ErrorBrandingModal from './components/ErrorBrandingModal';
import BulkShortenerModal from './components/BulkShortenerModal';
import PixelManagerModal from './components/PixelManagerModal';
import UserManualModal from './components/UserManualModal';
import BackupModal from './components/BackupModal';

import { 
  getStoredLinks, 
  createLink, 
  deleteLink, 
  getActiveWorkspaceId, 
  setActiveWorkspaceId,
  subscribeToStore
} from './services/storageService';

export default function App() {
  const [links, setLinks] = useState(getStoredLinks());
  const [, setActiveWsId] = useState(getActiveWorkspaceId());
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Default to the dark control-room palette unless the user has selected a theme.
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('kissurl_theme') || 'dark';
  });

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isPixelModalOpen, setIsPixelModalOpen] = useState(false);
  const [isWorkspaceAnalyticsOpen, setIsWorkspaceAnalyticsOpen] = useState(false);
  const [isUserManualOpen, setIsUserManualOpen] = useState(false);
  const [isBioStudioOpen, setIsBioStudioOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [isSafetyModalOpen, setIsSafetyModalOpen] = useState(false);
  const [isErrorBrandingModalOpen, setIsErrorBrandingModalOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [createInitialData, setCreateInitialData] = useState(null);
  const [activeQRLink, setActiveQRLink] = useState(null);
  const [activeAnalyticsLink, setActiveAnalyticsLink] = useState(null);
  const [activeSimulatorLink, setActiveSimulatorLink] = useState(null);

  // Check if current URL path is a bio page route (e.g. /bio/:handle or ?bio=:handle)
  const pathname = window.location.pathname;
  const searchParams = new URLSearchParams(window.location.search);
  const isWorkspaceRoute = pathname === '/' && searchParams.get('view') === 'workspace';
  const queryBio = searchParams.get('bio');
  const querySlug = searchParams.get('r');

  let bioHandle = null;
  if (queryBio) {
    bioHandle = queryBio;
  } else if (pathname.startsWith('/bio/')) {
    bioHandle = pathname.replace(/^\/bio\//, '').split('/')[0];
  }

  // Check if current URL path is a short redirect route (e.g. /r/:slug or /:slug)
  let redirectSlug = null;
  if (!bioHandle) {
    if (querySlug) {
      redirectSlug = querySlug;
    } else if (pathname.startsWith('/r/')) {
      redirectSlug = pathname.replace(/^\/r\//, '').split('/')[0];
    } else if (!isWorkspaceRoute && pathname.length > 1 && !pathname.includes('.') && pathname !== '/' && !pathname.startsWith('/bio')) {
      // Check if path matches a known slug or is a direct shortcode
      redirectSlug = pathname.substring(1).split('/')[0];
    }
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('kissurl_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Refresh links from browser-local storage.
  const loadData = async () => {
    setLinks(getStoredLinks());
  };

  // Subscribe to changes in browser-local storage.
  useEffect(() => {
    const unsubscribe = subscribeToStore(() => {
      setLinks(getStoredLinks());
      setActiveWsId(getActiveWorkspaceId());
    });

    return () => unsubscribe();
  }, []);

  const handleLinkCreated = async (newLinkData) => {
    const created = await createLink(newLinkData);
    await loadData();
    return created;
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this short link?')) {
      await deleteLink(id);
      await loadData();
    }
  };

  // If visiting a Link-in-Bio profile route, render the BioPageRenderer
  if (bioHandle) {
    return <BioPageRenderer handle={bioHandle} />;
  }

  // If visiting a short redirect URL, render the RedirectHandler
  if (redirectSlug) {
    return <RedirectHandler slug={redirectSlug} />;
  }

  if (!isWorkspaceRoute) {
    return <LandingPage links={links} onLinkCreated={handleLinkCreated} />;
  }

  return (
    <div className="caturl-dashboard">
      <DashboardSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onOpenCreateModal={() => {
          setCreateInitialData(null);
          setIsCreateModalOpen(true);
        }}
        onOpenAnalytics={() => setIsWorkspaceAnalyticsOpen(true)}
        onOpenBioStudio={() => setIsBioStudioOpen(true)}
        onOpenBulkModal={() => setIsBulkModalOpen(true)}
        onOpenSafetyModal={() => setIsSafetyModalOpen(true)}
        onOpenErrorBrandingModal={() => setIsErrorBrandingModalOpen(true)}
        onOpenBackupModal={() => setIsBackupModalOpen(true)}
        onOpenUserManual={() => setIsUserManualOpen(true)}
        onWorkspaceChanged={async (wsId) => {
          setActiveWsId(wsId);
          await setActiveWorkspaceId(wsId);
          await loadData();
        }}
      />

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="topbar-leading">
            <button type="button" className="mobile-menu-button" onClick={() => setIsSidebarOpen(true)} aria-label="Open navigation">
              <Menu size={19} />
            </button>
            <div className="topbar-breadcrumb">
              <span>WORKSPACE</span>
              <span className="breadcrumb-divider">/</span>
              <strong>OVERVIEW</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <span className="topbar-local-state"><span className="local-indicator" />LOCAL DATA</span>
            <button
              type="button"
              onClick={toggleTheme}
              className="topbar-icon-button"
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <button
              type="button"
              className="topbar-create-button"
              onClick={() => {
                setCreateInitialData(null);
                setIsCreateModalOpen(true);
              }}
            >
              <Plus size={16} /> <span>NEW LINK</span>
            </button>
          </div>
        </header>

        <main className="dashboard-content">
          <section className="dashboard-page-heading" id="dashboard-overview">
            <div>
              <div className="dashboard-overline"><span className="gold-rule" /> CATURL / CONTROL ROOM</div>
              <h1>Link activity, <span>in focus.</span></h1>
              <p>Your local workspace for creating, organizing, and reviewing short links.</p>
            </div>
            <div className="dashboard-date">
              <span>WORKSPACE MODE</span>
              <strong>PRIVATE · ON THIS DEVICE</strong>
            </div>
          </section>

          <DashboardOverview links={links} onOpenAnalytics={() => setIsWorkspaceAnalyticsOpen(true)} />

          <section className="dashboard-create-section" aria-label="Create a short link">
            <div className="section-index">01 <span>CREATE</span></div>
            <LandingHero
              onLinkCreated={handleLinkCreated}
              onOpenQR={(link) => setActiveQRLink(link)}
              onOpenSimulator={(link) => setActiveSimulatorLink(link)}
              onOpenStudioModal={(link) => {
                setCreateInitialData(link);
                setIsCreateModalOpen(true);
              }}
            />
          </section>

          <section id="hub-section" className="dashboard-links-section">
            <div className="links-section-heading">
              <div>
                <div className="section-index">02 <span>MANAGE</span></div>
                <h2>Your links</h2>
                <p>Search, copy, inspect, and organize the links saved in this workspace.</p>
              </div>
              <div className="links-count-block">
                <strong className="tabular-nums">{links.length.toLocaleString()}</strong>
                <span>LINKS IN WORKSPACE</span>
              </div>
            </div>

            <LinkList
              links={links}
              onDelete={handleDelete}
              onOpenQR={(link) => setActiveQRLink(link)}
              onOpenAnalytics={(link) => setActiveAnalyticsLink(link)}
              onOpenSimulator={(link) => setActiveSimulatorLink(link)}
            />
          </section>
        </main>

        <Footer
          onOpenUserManual={() => setIsUserManualOpen(true)}
          onOpenCreateModal={() => setIsCreateModalOpen(true)}
          onOpenBulkModal={() => setIsBulkModalOpen(true)}
          onOpenWorkspaceAnalytics={() => setIsWorkspaceAnalyticsOpen(true)}
          onOpenBioStudio={() => setIsBioStudioOpen(true)}
          onOpenPixelModal={() => setIsPixelModalOpen(true)}
          onOpenBackupModal={() => setIsBackupModalOpen(true)}
        />
      </div>

      {/* 8. Specialized Modals */}
      <LinkCreatorModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onLinkCreated={handleLinkCreated}
        initialData={createInitialData}
      />

      <UserManualModal
        isOpen={isUserManualOpen}
        onClose={() => setIsUserManualOpen(false)}
        onOpenCreateModal={() => {
          setCreateInitialData(null);
          setIsCreateModalOpen(true);
        }}
        onOpenBioStudio={() => setIsBioStudioOpen(true)}
        onOpenPixelModal={() => setIsPixelModalOpen(true)}
        onOpenWorkspaceAnalytics={() => setIsWorkspaceAnalyticsOpen(true)}
      />

      {activeQRLink && (
        <QRCodeModal
          link={activeQRLink}
          onClose={() => setActiveQRLink(null)}
        />
      )}

      {activeAnalyticsLink && (
        <AnalyticsModal
          link={activeAnalyticsLink}
          onClose={() => setActiveAnalyticsLink(null)}
          onRefreshData={loadData}
        />
      )}

      {isWorkspaceAnalyticsOpen && (
        <AnalyticsModal
          isWorkspaceMode={true}
          onClose={() => setIsWorkspaceAnalyticsOpen(false)}
          onRefreshData={loadData}
        />
      )}

      {activeSimulatorLink && (
        <SimulatorModal
          link={activeSimulatorLink}
          onClose={() => setActiveSimulatorLink(null)}
        />
      )}

      <PixelManagerModal
        isOpen={isPixelModalOpen}
        onClose={() => setIsPixelModalOpen(false)}
      />

      <BioPageStudioModal
        isOpen={isBioStudioOpen}
        onClose={() => setIsBioStudioOpen(false)}
      />

      <BulkShortenerModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        onLinksCreated={loadData}
      />

      <SafetyAuditModal
        isOpen={isSafetyModalOpen}
        onClose={() => setIsSafetyModalOpen(false)}
      />

      <ErrorBrandingModal
        isOpen={isErrorBrandingModalOpen}
        onClose={() => setIsErrorBrandingModalOpen(false)}
      />

      <BackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        onRestoreComplete={() => setTheme(localStorage.getItem('kissurl_theme') || 'dark')}
      />
    </div>
  );
}

