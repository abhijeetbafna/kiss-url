import React from 'react';
import { ArrowUpRight, ChartNoAxesCombined, MousePointer2, Route, ShieldCheck, WandSparkles } from 'lucide-react';
import { getDashboardMetrics } from '../services/dashboardMetrics';

function MetricCard({ label, value, note, icon: Icon }) {
  return (
    <article className="dashboard-metric">
      <div className="metric-label">
        <span>{label}</span>
        <Icon size={16} aria-hidden="true" />
      </div>
      <div className="metric-value tabular-nums">{value.toLocaleString()}</div>
      <div className="metric-note">{note}</div>
    </article>
  );
}

function ActivityChart({ data }) {
  const maxClicks = Math.max(1, ...data.map((entry) => entry.clicks));
  const points = data.map((entry, index) => {
    const x = 20 + index * 76;
    const y = 112 - (entry.clicks / maxClicks) * 90;
    return `${x},${y}`;
  }).join(' ');
  const hasActivity = data.some((entry) => entry.clicks > 0);

  return (
    <div className="activity-chart-wrap">
      {!hasActivity && (
        <p className="chart-empty-note">
          No recorded clicks in the past week. Click activity from this browser will appear here.
        </p>
      )}
      <svg className="activity-chart" viewBox="0 0 496 144" role="img" aria-label="Click activity over the last seven days">
        <line x1="20" y1="112" x2="476" y2="112" className="chart-baseline" />
        <line x1="20" y1="67" x2="476" y2="67" className="chart-gridline" />
        <line x1="20" y1="22" x2="476" y2="22" className="chart-gridline" />
        {hasActivity && <polyline points={points} className="chart-line" />}
        {data.map((entry, index) => {
          const x = 20 + index * 76;
          const y = 112 - (entry.clicks / maxClicks) * 90;
          return (
            <g key={entry.date}>
              {hasActivity && <circle cx={x} cy={y} r="3.5" className="chart-point" />}
              <text x={x} y="137" textAnchor="middle" className="chart-label">{entry.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function DashboardOverview({ links, onOpenAnalytics }) {
  const metrics = getDashboardMetrics(links);
  const topLinks = metrics.topLinks;
  const maxLinkClicks = Math.max(1, ...topLinks.map((link) => link.clicks));

  return (
    <section className="dashboard-overview" aria-label="Workspace overview">
      <div className="dashboard-metrics">
        <MetricCard label="SHORT LINKS" value={metrics.totalLinks} note="Saved in this browser" icon={Route} />
        <MetricCard label="LOCAL CLICKS" value={metrics.totalClicks} note="Recorded on this device" icon={MousePointer2} />
        <MetricCard label="TODAY" value={metrics.todayClicks} note="Clicks recorded today" icon={ChartNoAxesCombined} />
        <MetricCard label="PROTECTED" value={metrics.protectedLinks} note="Password-protected links" icon={ShieldCheck} />
      </div>

      <div className="dashboard-insights-grid">
        <article className="dashboard-panel activity-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">PERFORMANCE</span>
              <h2>Click activity</h2>
            </div>
            <button type="button" className="panel-text-action" onClick={onOpenAnalytics}>
              Open analytics <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="chart-summary">
            <strong className="tabular-nums">{metrics.totalClicks.toLocaleString()}</strong>
            <span>total local clicks</span>
            <span className="chart-period">LAST 7 DAYS</span>
          </div>
          <ActivityChart data={metrics.weeklyActivity} />
        </article>

        <article className="dashboard-panel top-links-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">LINK PERFORMANCE</span>
              <h2>Top links</h2>
            </div>
            <WandSparkles size={16} aria-hidden="true" className="panel-muted-icon" />
          </div>
          {topLinks.length === 0 ? (
            <div className="top-links-empty">
              <span>No links yet</span>
              <p>Your most-used links will appear here.</p>
            </div>
          ) : (
            <ol className="top-links-list">
              {topLinks.map((link, index) => (
                <li key={link.id}>
                  <span className="top-link-rank">{String(index + 1).padStart(2, '0')}</span>
                  <div className="top-link-content">
                    <span className="top-link-name">{link.title || link.slug}</span>
                    <span className="top-link-bar"><span style={{ width: `${(link.clicks / maxLinkClicks) * 100}%` }} /></span>
                  </div>
                  <span className="top-link-clicks tabular-nums">{link.clicks.toLocaleString()}</span>
                </li>
              ))}
            </ol>
          )}
        </article>
      </div>
    </section>
  );
}
